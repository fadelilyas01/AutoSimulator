.PHONY: ci ci-types ci-test ci-build ci-audit

ci: ci-types ci-test ci-build ci-audit

ci-types:
	npm run typecheck

ci-test:
	npm test

ci-build:
	npm run build

ci-audit:
	npm audit --audit-level=low
