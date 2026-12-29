$ sudo apt install sqlite3
$ sqlite3 longlist.db

Ctrl+l to move the terminal to top


## Database
A collection of data organized for creating, reading, updating, and deleting.

## Database Management System (DBMS)
Software via which you can interact with a database.

## SQL (Structured Query Langauge)
A language via which you can create,read,update and delete data in a database.

## Querying

$ SELECT * FROM "longlist";
$ SELECT "title", "author" FROM "longlist";

## LIMIT
$ SELECT "title" FROM "longlist" LIMIT 10;

## WHERE =, !=, <>
$ SELECT "title","author" FROM "longlist" WHERE "year"=2023;
$ SELECT "title","author" FROM "longlist" WHERE "year"!=2023;
$ SELECT "title","format" FROM "longlist";
$ SELECT "title","format" FROM "longlist" WHERE "format"!='hardcover';
$ SELECT "title","format" FROM "longlist" WHERE "format" <>'hardcover';

## NOT

$ SELECT "title","format" FROM "longlist" WHERE NOT "format" == 'hardcover';

## AND, OR, ()

$ SELECT "title","author" FROM "longlist" WHERE  "year" == 2022 OR "year"==2023;
$ SELECT "title","author" FROM "longlist" WHERE  ("year" == 2022 OR "year"==2023) AND "format" != 'hardcover';

## NULL

$ SELECT "title","translator" FROM "longlist" WHERE  "translator" IS NULL;
$ SELECT "title","translator" FROM "longlist" WHERE  "translator" NOT IS NULL;

## LIKE
$ SELECT "title" FROM "longlist" WHERE "title" LIKE '%love%';
$ SELECT "title" FROM "longlist" WHERE "title" LIKE 'The%';
$ SELECT "title" FROM "longlist" WHERE "title" LIKE 'The%the%';
$ SELECT "title" FROM "longlist" WHERE "title" LIKE 'P_re';
$ SELECT "title" FROM "longlist" WHERE "title" LIKE 'Ty__';

$ SELECT "title" FROM "longlist" WHERE "year" >= 2019 AND "year" <=2022;

$ SELECT "title" FROM "longlist" WHERE "year" BETWEEN 2019 AND 2022;

## Range
$ SELECT "title","rating" FROM "longlist" WHERE "rating" > 4.0;
$ SELECT "title","rating","votes" FROM "longlist" WHERE "rating" > 4.0 AND "votes">10000;


## Order by
$ SELECT "title","rating" FROM "longlist" ORDER BY "rating" LIMIT 10;
$ SELECT "title","rating" FROM "longlist" ORDER BY "rating" DESC LIMIT 10;
$ SELECT "title","rating","votes" FROM "longlist" ORDER BY "rating" DESC, "votes" DESC LIMIT 10;
$ SELECT "title" FROM "longlist" ORDER BY "title" ASC;

## Aggregate Functions COUNT,AVG,MIN,MAX,SUM

$ SELECT AVG("rating") FROM "longlist";
$ SELECT ROUND(AVG("rating"),2) FROM "longlist";
$ SELECT ROUND(AVG("rating"),2) AS "average rating" FROM "longlist";
$ SELECT MAX("rating") FROM "longlist";
$ SELECT MIN("rating") FROM "longlist";
$ SELECT SUM("votes") FROM "longlist";
$ SELECT COUNT(*) FROM "longlist";
$ SELECT COUNT("translator") FROM "longlist";
$ SELECT DISTINCT "publisher" FROM "longlist";
$ SELECT COUNT(DISTINCT "publisher") FROM "longlist";

.quit