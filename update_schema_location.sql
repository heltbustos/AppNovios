alter table profiles 
add column latitude float,
add column longitude float,
add column last_location_update timestamp with time zone;
