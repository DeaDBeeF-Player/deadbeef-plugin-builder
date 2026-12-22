if [ -z "$SF_SSH_KEY" ]; then
    echo "SSH key is not available, upload cancelled"
    exit 0
fi

echo Installing SSH key...

# Never let the key reach the log: tracing off while the key is handled.
# The key is piped straight into ssh-agent (printf is a shell builtin, so it
# doesn't appear in any process arguments), is never written to disk, and is
# removed from the environment so that rsync/ssh/sftp don't inherit it.
set +x
eval "$(ssh-agent -s)" >/dev/null
trap 'ssh-agent -k >/dev/null 2>&1 || true' EXIT
printf '%s\n' "$SF_SSH_KEY" | ssh-add - >/dev/null 2>&1 || {
    echo "Failed to load SSH key into ssh-agent"
    exit 1
}
unset SF_SSH_KEY

SSHOPTS="ssh -o StrictHostKeyChecking=no -v"

# Only files are uploaded, so -a without -r (-lptgoD): with -r the macOS rsync
# (openrsync) also sends --dirs, which SourceForge's rsyncsh rejects.
RSYNCOPTS="-lptgoD"

if [ ! -z $GITHUB_REF ]; then
    TRAVIS_BRANCH=${GITHUB_REF#"refs/heads/"}
    echo "Ref: $GITHUB_REF"
    echo "Branch: $TRAVIS_BRANCH"
fi

OUTDIR=temp/output

case "$TRAVIS_OS_NAME" in
    linux)
        echo Uploading Linux artifacts...
#        echo i686 ...
#        rsync $RSYNCOPTS -e "$SSHOPTS" $OUTDIR/i686/*.zip waker,deadbeef@frs.sourceforge.net:/home/frs/project/d/de/deadbeef/plugins/i686 || exit 1
        echo x86_64 ...
        rsync $RSYNCOPTS -e "$SSHOPTS" $OUTDIR/x86_64/*.zip waker,deadbeef@frs.sourceforge.net:/home/frs/project/d/de/deadbeef/plugins/x86_64 || exit 1
    ;;
    osx)
        echo Uploading Mac artifacts...
        echo x86_64 ...
        rsync $RSYNCOPTS -e "$SSHOPTS" $OUTDIR/universal/*.zip waker,deadbeef@frs.sourceforge.net:/home/frs/project/d/de/deadbeef/plugins/mac || exit 1
    ;;
    windows)
        echo Uploading Windows artifacts...
        echo x86_64 ...
        rsync $RSYNCOPTS -e "$SSHOPTS" $OUTDIR/x86_64/*.zip waker,deadbeef@frs.sourceforge.net:/home/frs/project/d/de/deadbeef/plugins/x86_64 || exit 1
    ;;
esac
