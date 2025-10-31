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

# Install Python packages for analysis and plotting, including pysam
RUN pip install --no-cache-dir \
    numpy pandas matplotlib seaborn jupyter pysam biopython scikit-bio plotly

# Create workspace and genome-reports directories with correct permissions
RUN mkdir -p /workspace/genome-reports && \
    chown -R jovyan:users /workspace

# Switch back to notebook user
USER $NB_UID
WORKDIR /workspace

# Expose notebook port
EXPOSE 8888

# Start notebook with no token (demo-friendly)
CMD ["start-notebook.sh", "--NotebookApp.token=''", "--NotebookApp.password=''"]