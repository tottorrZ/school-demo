-- ================================================================
-- School Demo — Supabase Schema
-- วิธีใช้: copy ทั้งไฟล์นี้แล้ว paste ลงใน Supabase SQL Editor
-- ================================================================

-- ----------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT        NOT NULL,
  role        TEXT        NOT NULL CHECK (role IN ('teacher', 'student')),
  class_name  TEXT,                                    -- เช่น 'ม.4/1' (สำหรับนักเรียน)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.attendance (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date        DATE        NOT NULL,
  status      TEXT        NOT NULL CHECK (status IN ('present', 'absent', 'late', 'leave')),
  note        TEXT,
  recorded_by UUID        REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT attendance_student_date_unique UNIQUE (student_id, date)
);

-- ----------------------------------------------------------------
-- 2. INDEXES
-- ----------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_attendance_student_id   ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date          ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date  ON public.attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_profiles_role            ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_class_name      ON public.profiles(class_name);

-- ----------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ----------------------------------------------------------------

ALTER TABLE public.profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- Helper function: ดึง role ของผู้ใช้ปัจจุบัน
-- SECURITY DEFINER เพื่อหลีกเลี่ยง RLS recursion บน profiles table
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$;

-- ---- Policies: profiles ----------------------------------------

-- ดูได้ถ้าเป็นข้อมูลตัวเอง หรือเป็นครู
CREATE POLICY "profiles: select own or teacher sees all"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR public.get_my_role() = 'teacher'
  );

-- แก้ไขได้เฉพาะข้อมูลตัวเอง
CREATE POLICY "profiles: update own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ---- Policies: attendance --------------------------------------

-- ครูเห็นทุก record
CREATE POLICY "attendance: teacher select all"
  ON public.attendance FOR SELECT
  USING (public.get_my_role() = 'teacher');

-- นักเรียนเห็นเฉพาะของตัวเอง
CREATE POLICY "attendance: student select own"
  ON public.attendance FOR SELECT
  USING (
    student_id = auth.uid()
    AND public.get_my_role() = 'student'
  );

-- ครูเพิ่ม record ได้
CREATE POLICY "attendance: teacher insert"
  ON public.attendance FOR INSERT
  WITH CHECK (public.get_my_role() = 'teacher');

-- ครูแก้ไข record ได้
CREATE POLICY "attendance: teacher update"
  ON public.attendance FOR UPDATE
  USING  (public.get_my_role() = 'teacher')
  WITH CHECK (public.get_my_role() = 'teacher');

-- ----------------------------------------------------------------
-- 4. TRIGGER: สร้าง profile อัตโนมัติเมื่อ user สมัคร
-- ----------------------------------------------------------------
-- metadata ที่ต้องส่งตอน signUp:
--   { full_name: 'ชื่อ', role: 'teacher' | 'student', class_name: 'ม.4/1' }

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, class_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    NEW.raw_user_meta_data->>'class_name'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------
-- 5. ข้อมูลตัวอย่าง (optional)
-- ----------------------------------------------------------------
-- สร้าง user ใน Supabase Auth Dashboard ก่อน แล้วนำ UUID มาใส่ที่นี่
-- หรือใช้ signUp() พร้อม metadata แล้ว trigger จะสร้าง profile ให้อัตโนมัติ
--
-- ตัวอย่าง:
-- UPDATE public.profiles SET class_name = 'ม.4/1' WHERE role = 'student';
