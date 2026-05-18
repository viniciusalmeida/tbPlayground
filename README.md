# TigerBeetle experiments

Following the examples at: https://github.com/tigerbeetle/tigerbeetle/tree/main/src/clients/node


## Instructions

### Setting up TigerBeetle

Install (locally):

```bash
curl -Lo tigerbeetle.zip https://mac.tigerbeetle.com && unzip tigerbeetle.zip
```

Generate the database file (development only):

```bash
./tigerbeetle format --cluster=0 --replica=0 --replica-count=1 --development ./example.tigerbeetle
```

The previous command creates the `example.tigerbeetle` file. Used at:

```bash
./tigerbeetle start --addresses=3000 --development ./example.tigerbeetle 
```

Or, after getting it installed, run:

```bash
bash run_fresh_tigerbeetle
```