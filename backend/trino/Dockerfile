# Extend vastdataorg/trino-vast with Python and PyYAML for secrets.yaml parsing
FROM vastdataorg/trino-vast:429

# Switch to root to install packages
USER root

# Install Python 3 and PyYAML for parsing secrets.yaml in entrypoint script
RUN microdnf install -y python3 python3-pip && \
    pip3 install --no-cache-dir pyyaml && \
    microdnf clean all

# Switch back to trino user
USER trino

# The entrypoint script will be mounted from docker-compose volumes
