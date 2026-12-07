1 server , 1 DB -> 10000 users

App -> Server -> Database (Thousands users)

To handle more than thousand of request coming at the same time, server can be slow,break
and we have two options

1. Vertical Scaling-
   you get a bigger server
   more processing power,more memory
   bigger server buys to time,
2. Horizontal Scaling
   Instead of making one box stronger,you stop making one box do all the works
   you run several ordinary servers and split the people between them.
   More Machines sharing the load
   few identical copies of your app running at the same time
   several instances of same app

# Load balancer

A load balancer distributes the incoming requests between the servers.

If a load balancer goes down , it doesn't matter you have healthy servers behind it , nobody can reach it.

# Stateless server

If you have more server and do not handle sessions properly.
you login in one server, and tries to get protected data from other servers
Rule:
Servers are not allowed to remember anything about your between the requests, No server keeps a note in its memory, notes goes somewhere all of them can reach
shared store (Redis) in memory store

# Connection Pooling & Read Replicas

One Database can have only few connections, when several connections try to connect with one db is will cause errors.

instead of every call tries to open a connection with Db, you always keeps few connections open at all time,
this is called "Connection Pool"

The easy wins:

1. Indexes in place
2. Connections pooled
3. No bad Queries

Make copies of the database:
One database stays original , where you can write goes there (Primary database)
others read only , if something changes in the primary , primary sends that changes out to the copies, so they stay up to date.
these copies are called "Read Replicas"

REPLICATION LAG -> the window where a copy is behind the primary

# Caching

Redis

# Queues and Background jobs

# Sharding
