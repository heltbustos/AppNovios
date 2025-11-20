-- Create a storage bucket for images
insert into storage.buckets (id, name, public) values ('images', 'images', true);

-- Allow public access to view images
create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'images' );

-- Allow authenticated users to upload images
create policy "Authenticated users can upload images"
  on storage.objects for insert
  with check ( bucket_id = 'images' and auth.role() = 'authenticated' );

-- Allow users to update/delete their own images (optional but good)
create policy "Users can update own images"
  on storage.objects for update
  using ( auth.uid() = owner );
