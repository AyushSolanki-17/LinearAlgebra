.PHONY: install dev build start clean

install:
	cd app && npm install

dev: ## run the Vector Lab at http://localhost:3000
	./run.sh dev

build:
	./run.sh build

start:
	./run.sh start

clean:
	rm -rf app/.next app/node_modules
