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

# Copy config loader
COPY config.py /home/jovyan/config.py

# Copy example notebooks
COPY examples/ /home/jovyan/examples/
RUN chown -R jovyan:users /home/jovyan/examples

# Create work directory with correct permissions (will be mounted over by NFS)
RUN mkdir -p /home/jovyan/work && \
    chown -R jovyan:users /home/jovyan/work && \
    chmod -R 755 /home/jovyan/work

# Switch back to notebook user
USER $NB_UID
WORKDIR /home/jovyan/work

# Expose notebook port
EXPOSE 8888

# Start JupyterLab with no token (demo-friendly)
# Use ServerApp instead of NotebookApp for JupyterLab
CMD ["start-notebook.sh", "--ServerApp.token=''", "--ServerApp.password=''"]