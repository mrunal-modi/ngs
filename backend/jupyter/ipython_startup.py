"""
IPython startup script to configure SQL Magic automatically
This file is copied to ~/.ipython/profile_default/startup/ during container startup
It ensures SQL Magic is configured correctly to avoid prettytable display errors
"""

try:
    # Load SQL magic extension
    get_ipython().run_line_magic('load_ext', 'sql')

    # Configure SQL magic to use pandas DataFrames instead of prettytable
    # This avoids the KeyError: 'DEFAULT' bug in prettytable
    get_ipython().run_line_magic('config', 'SqlMagic.autopandas = True')
    get_ipython().run_line_magic('config', 'SqlMagic.feedback = False')

    print("✅ SQL Magic auto-configured (autopandas mode enabled)")

except Exception as e:
    # Silently fail if SQL magic is not available or already loaded
    # This prevents errors when restarting kernels
    pass
