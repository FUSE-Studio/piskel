# Build/publish Piskel (Pixelart) for the satellite-apps architecture.
#
# Decoupled satellite-CDN model (same as gamefroot-editor-4): the satellite CDN
# (satellite.fusestudio.net) serves the hashed assets publicly, while the
# Laravel shell reads pixelart/index.html from S3 at request time and serves it
# behind login (the CDN blocks */index.html at the edge). Publishing IS the
# deploy — no Laravel redeploy is needed; changes go live at
# my.fusestudio.net/pixelart within the shell's ~5 min index.html cache.
#
#   make          # -> dest/local/, CDN base LOCAL_ORIGIN/pixelart/, no publish
#   make local    # same as above
#   make dev      # -> dev.satellite.fusestudio.net/pixelart/  (profile fuse-dev)
#   make prod     # -> satellite.fusestudio.net/pixelart/      (profile fuse-prod)
#
# `make local` needs a local static origin serving dest/local at LOCAL_ORIGIN
# (default https://satellite.fusestudio.test) — e.g. a Herd/Valet site aliased
# to a directory with a `pixelart` symlink into this repo's dest/local. See
# docs/adding-satellite-apps.md in the my repo. Override with:
#   LOCAL_ORIGIN=http://localhost:8080 make local
#
# Requires Node 24 (see .nvmrc). Run `nvm use` before `make *`. Node 26 is not
# yet supported: grunt-contrib-uglify 2.x pulls in browserify-zlib, which needs
# the `_stream_transform` module Node 26 removed (fix: grunt-contrib-uglify 5.x).

PREFIX       = pixelart
AWS_REGION   = us-east-2
AWS_OPTS     = --profile $(AWS_PROFILE) --region $(AWS_REGION)
LOCAL_ORIGIN ?= https://satellite.fusestudio.test

# Hashed, timestamp-versioned bundles (see Gruntfile.js) can be cached forever;
# index.html, images and fonts are unhashed and must revalidate.
BUNDLES         = --include "js/piskel-packaged*.js" --include "css/piskel-style-packaged*.css"
EXCLUDE_BUNDLES = --exclude "js/piskel-packaged*.js" --exclude "css/piskel-style-packaged*.css"
IMMUTABLE       = public, max-age=31536000, immutable

.DEFAULT_GOAL := local

.PHONY: local dev prod build publish

# Grunt always writes the versioned build to dest/prod (see Gruntfile.js).
# This copies it into its own dest/local/ so it isn't clobbered by a later
# `make dev`/`make prod`, and a stale local build is never mistaken for one.
local: CDN_BASE = $(LOCAL_ORIGIN)/$(PREFIX)/
local: build
	rm -rf dest/local
	cp -R dest/prod dest/local

dev:  AWS_PROFILE = fuse-dev
dev:  CDN_BASE    = https://dev.satellite.fusestudio.net/$(PREFIX)/
dev:  publish

prod: AWS_PROFILE = fuse-prod
prod: CDN_BASE    = https://satellite.fusestudio.net/$(PREFIX)/
prod: publish

build:
	yarn install --ignore-scripts
	# Bake the absolute CDN base into index.html so the page (served from the
	# Laravel origin, or a local Herd/Valet site for `make local`) loads its
	# hashed assets from the right origin.
	# Use the local grunt-cli (node_modules/.bin, provided by yarn install above)
	# via npx — don't rely on a globally-installed `grunt` on PATH.
	PISKEL_CDN_BASE=$(CDN_BASE) npx grunt

publish: build
	@BUCKET=$$(aws $(AWS_OPTS) ssm get-parameter --name /laravel/satellite-apps-bucket --query Parameter.Value --output text); \
	DIST=$$(aws $(AWS_OPTS) ssm get-parameter --name /laravel/satellite-cdn-distribution-id --query Parameter.Value --output text); \
	echo "Publishing to s3://$$BUCKET/$(PREFIX)/ (profile: $(AWS_PROFILE), base: $(CDN_BASE))"; \
	echo "  hashed bundles -> immutable"; \
	aws $(AWS_OPTS) s3 sync dest/prod/ s3://$$BUCKET/$(PREFIX)/ --exclude "*" $(BUNDLES) --cache-control "$(IMMUTABLE)"; \
	echo "  everything else -> no-cache (no --delete: a briefly-stale index.html must still find old bundles)"; \
	aws $(AWS_OPTS) s3 sync dest/prod/ s3://$$BUCKET/$(PREFIX)/ $(EXCLUDE_BUNDLES) --cache-control "no-cache"; \
	echo "  invalidating CloudFront /$(PREFIX)/*"; \
	aws $(AWS_OPTS) cloudfront create-invalidation --distribution-id "$$DIST" --paths "/$(PREFIX)/*" >/dev/null; \
	echo "Done. Live behind /pixelart within ~5 min."
