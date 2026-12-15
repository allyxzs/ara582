.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara582 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara582 demo

grafico:
	./bin/ara582 grafico > assets/grafico.svg

serve:
	./bin/ara582 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara582 grafico > /tmp/ara582-grafico-check.svg
	diff assets/grafico.svg /tmp/ara582-grafico-check.svg
	./bin/ara582 demo > /dev/null
	./bin/ara582 analisar exemplo/limpeza.json > /dev/null

clean:
	rm -rf node_modules dist
