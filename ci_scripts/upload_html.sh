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

if [ ! -z $GITHUB_REF ]; then
    TRAVIS_BRANCH=${GITHUB_REF#"refs/heads/"}
    echo "Ref: $GITHUB_REF"
    echo "Branch: $TRAVIS_BRANCH"
fi

OUTDIR=temp/output

case "$TRAVIS_OS_NAME" in
    linux)
        echo Generating html ...
        cat web/header.html >$OUTDIR/web/plugins.html
        cat web/plugins-head.html >>$OUTDIR/web/plugins.html
        cat $OUTDIR/web/plugins-content.html >>$OUTDIR/web/plugins.html
        cat web/footer.html >>$OUTDIR/web/plugins.html

        echo Uploading html ...
        rsync -a -e "$SSHOPTS" $OUTDIR/web/plugins.html waker,deadbeef@web.sourceforge.net:/home/groups/d/de/deadbeef/htdocs/ || exit 1
    ;;
esac
