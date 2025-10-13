@echo off
echo Adding maxMembers column to Brands table...
set PGPASSWORD=9044
psql -U postgres -d fckfsh -f backend\migrations\add_maxMembers_to_brands.sql
echo Migration completed!
pause

