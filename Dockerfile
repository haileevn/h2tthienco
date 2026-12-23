FROM node:22-bookworm-slim AS ziwei
ARG ZIWEI_REF=main
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
RUN git clone https://github.com/Renhuai123/ziwei-doushu.git /opt/ziwei && git -C /opt/ziwei checkout "$ZIWEI_REF" && git -C /opt/ziwei rev-parse HEAD > /opt/ziwei-revision
WORKDIR /opt/ziwei
RUN npm ci && npm install --no-save --package-lock=false tsx@4.20.6
COPY bridge.ts .
FROM python:3.12-slim
ARG ENGINE_REF=main
ARG H2T_ENABLE_EMBEDDINGS=0
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
RUN git clone https://github.com/fanzr-arch/numerologist_skills.git /opt/engines && git -C /opt/engines checkout "$ENGINE_REF" && git -C /opt/engines rev-parse HEAD > /opt/engine-revision
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt -r /opt/engines/bazi/scripts/requirements.txt -r /opt/engines/ziwei-doushu/scripts/requirements.txt -r /opt/engines/qimen-dunjia/scripts/requirements.txt
RUN if [ "$H2T_ENABLE_EMBEDDINGS" = "1" ]; then pip install --no-cache-dir sentence-transformers==3.4.1; fi
COPY --from=ziwei /usr/local/bin/node /usr/local/bin/node
COPY --from=ziwei /opt/ziwei /opt/ziwei
COPY --from=ziwei /opt/ziwei-revision /opt/ziwei-revision
COPY app.py dual.py knowledge.py knowledge_pro.py knowledge.json intelligence.py calendar_vn.py cloud.py hardening.py backup.py .
COPY static static
RUN useradd -m appuser && mkdir -p /app/data && chown appuser:appuser /app/data
ENV H2T_DB_PATH=/app/data/cloud.sqlite3
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health',timeout=3)" || exit 1
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000"]
