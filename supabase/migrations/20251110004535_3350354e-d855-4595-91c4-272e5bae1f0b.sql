-- Enable realtime for bookings tables
ALTER TABLE bookings REPLICA IDENTITY FULL;
ALTER TABLE restaurant_bookings REPLICA IDENTITY FULL;
ALTER TABLE car_rental_bookings REPLICA IDENTITY FULL;
ALTER TABLE cleaning_bookings REPLICA IDENTITY FULL;
ALTER TABLE experience_bookings REPLICA IDENTITY FULL;
ALTER TABLE agent_bookings REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE restaurant_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE car_rental_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE cleaning_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE experience_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE agent_bookings;