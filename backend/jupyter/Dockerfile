# genome-portraits/Dockerfile
FROM jupyter/base-notebook:latest

# Switch to root to install system packages
USER root

# Install system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        samtools \
        bcftools \
        gnuplot \
        wget \
        curl \
        build-essential \
        && rm -rf /var/lib/apt/lists/*

# Install mosdepth (pinned to v0.3.7)
ARG MOSDEPTH_VERSION=0.3.7
RUN wget -q https://github.com/brentp/mosdepth/releases/download/v${MOSDEPTH_VERSION}/mosdepth && \
    chmod +x mosdepth && mv mosdepth /usr/local/bin/

# Copy requirements and install Python packages
COPY requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

# Copy config loader and IPython startup script
COPY config.py /home/jovyan/config.py
COPY ipython_startup.py /home/jovyan/ipython_startup.py

# Copy example notebooks (these will be copied to NFS on startup)
COPY vastpy-examples/ /home/jovyan/vastpy-examples/
COPY trino-examples/ /home/jovyan/trino-examples/
RUN chown -R jovyan:users /home/jovyan/vastpy-examples && \
    chown -R jovyan:users /home/jovyan/trino-examples && \
    chown jovyan:users /home/jovyan/ipython_startup.py

# Copy startup scripts
COPY copy-examples.sh /usr/local/bin/copy-examples.sh
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/copy-examples.sh && \
    chmod +x /usr/local/bin/entrypoint.sh

# Create work directory with correct permissions (will be mounted over by NFS)
RUN mkdir -p /home/jovyan/work && \
    chown -R jovyan:users /home/jovyan/work && \
    chmod -R 755 /home/jovyan/work

# Switch back to notebook user
USER $NB_UID
WORKDIR /home/jovyan/work

# Expose notebook port
EXPOSE 8888

# Use custom entrypoint to copy examples before starting Jupyter
# Start JupyterLab with no token (demo-friendly) and allow iframe embedding
# Set base_url to /jupyter for nginx reverse proxy (no /api prefix)
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["--ServerApp.token=''", "--ServerApp.password=''", "--ServerApp.allow_origin='*'", "--ServerApp.disable_check_xsrf=True", "--ServerApp.base_url=/jupyter", "--ContentsManager.allow_hidden=True", "--ServerApp.tornado_settings={'headers': {'Content-Security-Policy': \"frame-ancestors 'self' http://localhost:3000 http://10.143.11.111\"}}"]