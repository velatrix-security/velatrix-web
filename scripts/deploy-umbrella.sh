#!/usr/bin/env bash
set -euo pipefail

# Velatrix (velatrix.io) Umbrella Portal deployment script.
# Supports both environment variables (non-interactive / CloudShell) and interactive prompts.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_FILE="${REPO_ROOT}/infrastructure/cloudformation/umbrella-stack.yaml"

STACK_NAME="${STACK_NAME:-velatrix-umbrella-portal}"
AWS_REGION="${AWS_REGION:-us-east-1}"
PRIMARY_DOMAIN="${PRIMARY_DOMAIN:-}"
WWW_DOMAIN="${WWW_DOMAIN:-}"
ACM_CERTIFICATE_ARN="${ACM_CERTIFICATE_ARN:-}"
ROUTE53_HOSTED_ZONE_ID="${ROUTE53_HOSTED_ZONE_ID:-}"
DRY_RUN="${DRY_RUN:-false}"
NON_INTERACTIVE="${NON_INTERACTIVE:-false}"

for arg in "$@"; do
  case "$arg" in
    --dry-run)
      DRY_RUN="true"
      ;;
    --non-interactive)
      NON_INTERACTIVE="true"
      ;;
    *)
      echo "Unknown argument: $arg" >&2
      echo "Usage: $0 [--dry-run] [--non-interactive]" >&2
      exit 1
      ;;
  esac
done

prompt_if_empty() {
  local var_name="$1"
  local prompt_text="$2"
  local default_value="$3"
  local current_value="${!var_name}"

  if [[ -n "$current_value" ]]; then
    return 0
  fi

  if [[ "$NON_INTERACTIVE" == "true" ]]; then
    printf -v "$var_name" '%s' "$default_value"
    return 0
  fi

  read -r -p "${prompt_text} [${default_value}]: " user_input
  if [[ -z "$user_input" ]]; then
    printf -v "$var_name" '%s' "$default_value"
  else
    printf -v "$var_name" '%s' "$user_input"
  fi
}

echo "=== Velatrix Umbrella Portal Deployment ==="

# Pre-flight verification
command -v aws >/dev/null 2>&1 || { echo "Error: aws CLI is required." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "Error: npm is required." >&2; exit 1; }

echo "[1/6] Verifying AWS caller identity..."
aws sts get-caller-identity --output table >/dev/null

prompt_if_empty PRIMARY_DOMAIN "Primary domain name" "velatrix.io"
prompt_if_empty WWW_DOMAIN "WWW domain alias (leave empty to skip)" "www.velatrix.io"
prompt_if_empty ACM_CERTIFICATE_ARN "ACM Certificate ARN in us-east-1 (leave empty for default CloudFront cert)" ""
prompt_if_empty ROUTE53_HOSTED_ZONE_ID "Route 53 Hosted Zone ID (leave empty for Cloudflare DNS)" ""

# Normalize inputs (trim trailing slashes and whitespace)
PRIMARY_DOMAIN="${PRIMARY_DOMAIN%/}"
WWW_DOMAIN="${WWW_DOMAIN%/}"

echo "[2/6] Validating CloudFormation template..."
aws cloudformation validate-template \
  --region "$AWS_REGION" \
  --template-body "file://${TEMPLATE_FILE}" >/dev/null

echo "[3/6] Building frontend bundle..."
pushd "$REPO_ROOT" >/dev/null
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi
npm run build
popd >/dev/null

PARAM_OVERRIDES=(
  "PrimaryDomainName=${PRIMARY_DOMAIN}"
  "WwwDomainName=${WWW_DOMAIN}"
  "AcmCertificateArn=${ACM_CERTIFICATE_ARN}"
  "Route53HostedZoneId=${ROUTE53_HOSTED_ZONE_ID}"
)

if [[ "$DRY_RUN" == "true" ]]; then
  echo "[DRY-RUN] Previewing CloudFormation change set without executing..."
  aws cloudformation deploy \
    --region "$AWS_REGION" \
    --stack-name "$STACK_NAME" \
    --template-file "$TEMPLATE_FILE" \
    --no-execute-changeset \
    --no-fail-on-empty-changeset \
    --parameter-overrides "${PARAM_OVERRIDES[@]}"
  echo "[DRY-RUN] Complete. No resources were modified and no files were uploaded."
  exit 0
fi

echo "[4/6] Deploying CloudFormation stack '${STACK_NAME}' in ${AWS_REGION}..."
aws cloudformation deploy \
  --region "$AWS_REGION" \
  --stack-name "$STACK_NAME" \
  --template-file "$TEMPLATE_FILE" \
  --no-fail-on-empty-changeset \
  --parameter-overrides "${PARAM_OVERRIDES[@]}"

get_output() {
  local key="$1"
  aws cloudformation describe-stacks \
    --region "$AWS_REGION" \
    --stack-name "$STACK_NAME" \
    --query "Stacks[0].Outputs[?OutputKey=='${key}'].OutputValue" \
    --output text
}

UMBRELLA_URL="$(get_output UmbrellaUrl)"
CF_TARGET="$(get_output CloudFrontCnameTarget)"
BUCKET_NAME="$(get_output WebsiteBucketName)"
DISTRIBUTION_ID="$(get_output DistributionId)"

echo "[5/6] Syncing dist/ to s3://${BUCKET_NAME}..."
aws s3 sync "${REPO_ROOT}/dist" "s3://${BUCKET_NAME}" \
  --region "$AWS_REGION" \
  --delete \
  --exclude "index.html" \
  --cache-control "public,max-age=31536000,immutable"

aws s3 cp "${REPO_ROOT}/dist/index.html" "s3://${BUCKET_NAME}/index.html" \
  --region "$AWS_REGION" \
  --cache-control "no-cache,no-store,must-revalidate" \
  --content-type "text/html; charset=utf-8"

echo "[6/6] Creating CloudFront invalidation for distribution ${DISTRIBUTION_ID}..."
aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "/*" >/dev/null

echo ""
echo "=== Deployment Complete ==="
echo "UmbrellaUrl           : ${UMBRELLA_URL}"
echo "CloudFrontCnameTarget : ${CF_TARGET}"
echo "WebsiteBucketName     : ${BUCKET_NAME}"
echo "DistributionId        : ${DISTRIBUTION_ID}"

if [[ -z "$ROUTE53_HOSTED_ZONE_ID" ]]; then
  echo ""
  echo "=== Cloudflare DNS Configuration Instructions ==="
  echo "Route53HostedZoneId was left empty. Configure the following records in Cloudflare DNS:"
  echo "  1. Apex CNAME Flattening:"
  echo "     Type: CNAME | Name: @ (${PRIMARY_DOMAIN}) | Target: ${CF_TARGET} | Proxy: DNS only (recommended for CloudFront TLS) or Proxied (Full Strict)"
  if [[ -n "$WWW_DOMAIN" ]]; then
    echo "  2. WWW Subdomain:"
    echo "     Type: CNAME | Name: www (${WWW_DOMAIN}) | Target: ${CF_TARGET} | Proxy: DNS only (recommended for CloudFront TLS) or Proxied (Full Strict)"
  fi
  echo "  3. Ensure Cloudflare SSL/TLS encryption mode is set to 'Full (strict)' if proxying is enabled."
fi
