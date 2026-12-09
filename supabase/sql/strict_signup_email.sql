-- Đăng ký chỉ nhận hộp thư cá nhân của nhà cung cấp phổ biến. Chặn cả khi gọi Auth API trực tiếp.
-- Loại: email doanh nghiệp/.edu/.gov, tên miền lạ, thư tạm (temp mail) và địa chỉ phụ có dấu "+".
create or replace function public.hu_check_signup_email() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  addr text := lower(btrim(coalesce(new.email, '')));
  local_part text; dom text;
begin
  if addr = '' then return new; end if;                       -- người dùng ẩn danh/điện thoại không đi qua đây
  local_part := split_part(addr, '@', 1);
  dom := split_part(addr, '@', 2);
  if position('+' in local_part) > 0 then
    raise exception 'Email không được chứa dấu +' using errcode = 'P0001';
  end if;
  if dom not in ('gmail.com','googlemail.com','outlook.com','hotmail.com','live.com','msn.com','yahoo.com',
                 'yahoo.com.vn','ymail.com','icloud.com','me.com','proton.me','protonmail.com','zoho.com') then
    raise exception 'Chỉ nhận email cá nhân phổ biến (Gmail, Outlook, Yahoo, iCloud, Proton, Zoho)' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.hu_check_signup_email() from public, anon, authenticated;
drop trigger if exists hu_check_signup_email on auth.users;
create trigger hu_check_signup_email before insert on auth.users
  for each row execute function public.hu_check_signup_email();
