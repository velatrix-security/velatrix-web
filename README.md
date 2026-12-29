# Velatrix Umbrella Portal (`velatrix.io`)

Unified enterprise suite launcher and umbrella web portal linking all 6 Velatrix deterministic audit, compliance, and cost-recovery platforms under `velatrix.io`.

## 1. Architecture Overview

The umbrella portal serves as the central entry point at `https://velatrix.io` (and `https://www.velatrix.io`), routing users to each isolated platform subdomain while sharing a consistent 4-channel enterprise delivery architecture (Standalone CLI/PowerShell, Hosted Cognito PKCE Portal, CI/CD GitHub Action with SARIF, and JSON-RPC 2.0 MCP Server).

```mermaid
flowchart TD
    Users["Enterprise Users & Auditors"] --> DNS["DNS Layer (Cloudflare DNS or Route 53)"]
    DNS --> CF["CloudFront Distribution (HTTP/2 & HTTP/3, TLSv1.3_2025, Strict CSP/HSTS)"]
    CF -->|OAC SigV4| S3["Private S3 Bucket (velatrix.io Static Portal)"]

    S3 --> PQC["QuantumReady (pqc.velatrix.io)"]
    S3 --> ACC["AccessReady (access.velatrix.io)"]
    S3 --> LSE["LeaseReady (lease.velatrix.io)"]
    S3 --> CLM["ClaimReady (claim.velatrix.io)"]
    S3 --> TRD["TradeReady (trade.velatrix.io)"]
    S3 --> LIC["LicenseReady (license.velatrix.io)"]
```

### Connected Platforms

| Platform | Subdomain | Primary Focus |
| :--- | :--- | :--- |
| **QuantumReady** | `https://pqc.velatrix.io` | Multi-Cloud Post-Quantum Cryptography, CycloneDX 1.6 CBOM, Mosca HNDL risk |
| **AccessReady** | `https://access.velatrix.io` | WCAG 2.2 AA/AAA, ADA Title II/III, EU EAA, automated VPAT 2.5 / ACR |
| **LeaseReady** | `https://lease.velatrix.io` | Commercial Lease & CAM Reconciliation Audits, NNN overcharge recovery |
| **ClaimReady** | `https://claim.velatrix.io` | Healthcare Pre-Submission Claim Scrubber, NCCI/Modifier edits, CARC denial recovery |
| **TradeReady** | `https://trade.velatrix.io` | EU CBAM Embedded Emissions, Section 301/232 Tariff Exposure, CSRD/SB-253 |
| **LicenseReady** | `https://license.velatrix.io` | SPDX OSS Copyleft M&A Due Diligence, Oracle Java SE / Broadcom Audit Defense |

## 2. Minimum Requirements and Prerequisites

- **Node.js**: v20.x or later and **npm** v10.x or later
- **AWS CLI**: v2.x configured with permissions for CloudFormation, S3, CloudFront, and (optionally) Route 53
- **ACM Certificate (for custom domain)**: An issued AWS Certificate Manager (ACM) certificate in `us-east-1` covering `velatrix.io` and `*.velatrix.io`
- **Shell environment**: AWS CloudShell, Linux/macOS Bash, or Windows PowerShell 5.1+ (for local Node builds)

## 3. Pre-Flight Verification

Run these checks before building or deploying to AWS:

1. **Verify AWS identity and target account:**
   ```bash
   aws sts get-caller-identity
   ```
2. **Verify `us-east-1` ACM certificate status (if deploying with custom domain):**
   ```bash
   aws acm list-certificates --region us-east-1 --certificate-statuses ISSUED
   ```
3. **Verify Node.js and npm versions:**
   ```bash
   node -v && npm -v
   ```

## 4. Quickstart (Local Development)

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Build the production bundle and verify TypeScript compilation:

```bash
npm run build
```

## 5. AWS Deployment

The CloudFormation template at `infrastructure/cloudformation/umbrella-stack.yaml` provisions:
- Private S3 bucket with AES-256 encryption, versioning, and public access blocked
- CloudFront Origin Access Control (OAC) with SigV4 signing
- CloudFront distribution with `HttpVersion: http2and3`, `TLSv1.3_2025` (when `AcmCertificateArn` is provided), and strict security headers (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`)
- Optional Route 53 `A` and `AAAA` alias records

### 5.1 Dry-Run Preview

Preview the CloudFormation change set without modifying resources:

```bash
bash scripts/deploy-umbrella.sh --dry-run
```

### 5.2 Interactive Deployment (CloudShell / Bash)

```bash
bash scripts/deploy-umbrella.sh
```

### 5.3 Non-Interactive Environment Variable Deployment

```bash
STACK_NAME=velatrix-umbrella-portal \
AWS_REGION=us-east-1 \
PRIMARY_DOMAIN=velatrix.io \
WWW_DOMAIN=www.velatrix.io \
ACM_CERTIFICATE_ARN=arn:aws:acm:us-east-1:ACCOUNT_ID:certificate/CERT_ID \
ROUTE53_HOSTED_ZONE_ID="" \
NON_INTERACTIVE=true \
bash scripts/deploy-umbrella.sh
```

### 5.4 DNS Configuration

- **Cloudflare DNS (External):** Leave `ROUTE53_HOSTED_ZONE_ID` empty. After deployment, create CNAME records in Cloudflare DNS using the `CloudFrontCnameTarget` stack output:
  - `@` (`velatrix.io`) -> `<CloudFrontCnameTarget>` (CNAME Flattening; DNS only or Proxied with SSL/TLS set to **Full (strict)**)
  - `www` (`www.velatrix.io`) -> `<CloudFrontCnameTarget>`
- **Amazon Route 53:** Provide your `Route53HostedZoneId` parameter together with `AcmCertificateArn` to create apex and `www` `A`/`AAAA` alias records automatically.

## 6. Cleanup and Teardown

To empty the versioned S3 bucket and delete the CloudFormation stack:

```bash
bash scripts/teardown.sh
```

For non-interactive teardown:

```bash
STACK_NAME=velatrix-umbrella-portal AWS_REGION=us-east-1 bash scripts/teardown.sh --force
```

If using Cloudflare DNS, remove the manual CNAME records for `velatrix.io` and `www.velatrix.io` after stack deletion completes.

## 7. License

This project is licensed under the Apache License 2.0. See [LICENSE](LICENSE) for full terms.
