FROM node:24-bookworm-slim

WORKDIR /app

# Install Python for Semgrep
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Semgrep in an isolated Python environment
RUN python3 -m venv /opt/semgrep-venv \
    && /opt/semgrep-venv/bin/pip install --no-cache-dir semgrep==1.190.0

ENV PATH="/opt/semgrep-venv/bin:${PATH}"
ENV SEMGREP_BIN="/opt/semgrep-venv/bin/semgrep"
ENV GITLEAKS_BIN="/usr/local/bin/gitleaks"

# Install pinned Gitleaks release
ARG GITLEAKS_VERSION=8.30.1

RUN set -eux; \
    case "$(dpkg --print-architecture)" in \
      amd64) \
        GITLEAKS_ARCH="linux_x64"; \
        GITLEAKS_SHA="551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"; \
        ;; \
      arm64) \
        GITLEAKS_ARCH="linux_arm64"; \
        GITLEAKS_SHA="e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080"; \
        ;; \
      *) echo "Unsupported architecture"; exit 1 ;; \
    esac; \
    curl -fsSL \
      "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_${GITLEAKS_ARCH}.tar.gz" \
      -o /tmp/gitleaks.tar.gz; \
    echo "${GITLEAKS_SHA}  /tmp/gitleaks.tar.gz" | sha256sum -c -; \
    tar -xzf /tmp/gitleaks.tar.gz -C /usr/local/bin gitleaks; \
    chmod +x /usr/local/bin/gitleaks; \
    rm /tmp/gitleaks.tar.gz

# Install backend dependencies
COPY package*.json ./
RUN npm ci

# Copy backend source
COPY . .

# Compile TypeScript and remove development dependencies
RUN npm run build && npm prune --omit=dev

ENV NODE_ENV=production

EXPOSE 5000

CMD ["npm", "start"]


