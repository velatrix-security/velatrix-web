#!/usr/bin/env bash
set -euo pipefail

# Velatrix (velatrix.io) Umbrella Portal teardown script.
# Empties the versioned S3 website bucket and deletes the CloudFormation stack.
# Supports both environment variables and interactive confirmation.

STACK_NAME="${STACK_NAME:-velatrix-umbrella-portal}"
AWS_REGION="${AWS_REGION:-us-east-1}"
FORCE_DELETE="${FORCE_DELETE:-false}"

for arg in "$@"; do
  case "$arg" in
    --force)
      FORCE_DELETE="true"
      ;;
    *)
      echo "Unknown argument: $arg" >&2
      echo "Usage: $0 [--force]" >&2
      exit 1
      ;;
  esac
done

command -v aws >/dev/null 2>&1 || { echo "Error: aws CLI is required." >&2; exit 1; }

echo "=== Velatrix Umbrella Portal Teardown ==="
aws sts get-caller-identity --output table >/dev/null

if [[ "$FORCE_DELETE" != "true" ]]; then
  read -r -p "Delete stack '${STACK_NAME}' in region '${AWS_REGION}' and empty its S3 bucket? (yes/no): " confirm
  if [[ "$confirm" != "yes" ]]; then
    echo "Teardown cancelled."
    exit 0
  fi
fi

BUCKET_NAME="$(aws cloudformation describe-stacks \
  --region "$AWS_REGION" \
  --stack-name "$STACK_NAME" \
  --query "Stacks[0].Outputs[?OutputKey=='WebsiteBucketName'].OutputValue" \
  --output text 2>/dev/null || true)"

if [[ -n "$BUCKET_NAME" && "$BUCKET_NAME" != "None" ]]; then
  echo "[1/3] Removing current objects from s3://${BUCKET_NAME}..."
  aws s3 rm "s3://${BUCKET_NAME}" --recursive --region "$AWS_REGION" || true

  echo "[2/3] Removing object versions and delete markers from s3://${BUCKET_NAME}..."
  python3 - "$BUCKET_NAME" "$AWS_REGION" <<'PY'
import json
import subprocess
import sys

bucket = sys.argv[1]
region = sys.argv[2]

while True:
    raw = subprocess.check_output(
        ["aws", "s3api", "list-object-versions", "--bucket", bucket, "--region", region, "--output", "json"],
        text=True,
    )
    data = json.loads(raw)
    items = []
    for key_group in ("Versions", "DeleteMarkers"):
        for entry in data.get(key_group, []):
            items.append({"Key": entry["Key"], "VersionId": entry["VersionId"]})
    if not items:
        break
    for i in range(0, len(items), 1000):
        batch = {"Objects": items[i : i + 1000], "Quiet": True}
        subprocess.check_call(
            [
                "aws",
                "s3api",
                "delete-objects",
                "--bucket",
                bucket,
                "--region",
                region,
                "--delete",
                json.dumps(batch),
            ],
            stdout=subprocess.DEVNULL,
        )
PY
else
  echo "[1/3] Stack or WebsiteBucketName output not found. Proceeding to stack deletion..."
fi

echo "[3/3] Deleting CloudFormation stack '${STACK_NAME}'..."
aws cloudformation delete-stack \
  --region "$AWS_REGION" \
  --stack-name "$STACK_NAME"

aws cloudformation wait stack-delete-complete \
  --region "$AWS_REGION" \
  --stack-name "$STACK_NAME"

echo "=== Teardown Complete ==="
echo "Stack '${STACK_NAME}' and its associated S3 bucket have been removed."
echo "Reminder: Remove any manual Cloudflare DNS CNAME records pointing to the deleted CloudFront distribution."
