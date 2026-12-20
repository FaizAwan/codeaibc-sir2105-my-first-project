-- Sample rows (app.py also seeds demo data at startup; these are safe to re-run)
INSERT INTO schools (name) VALUES ('Demo School') ON CONFLICT (name) DO NOTHING;

INSERT INTO subjects (school_id, class_level, name, icon, chapters_count)
SELECT s.id, 5, x.name, x.icon, x.count FROM schools s,
 (VALUES ('English','book',14),('Mathematics','calc',15),('Science','flask',12),
         ('Social Studies','globe',11),('Computer','laptop',9),('Islamiat','moon',10)) AS x(name,icon,count)
WHERE s.name = 'Demo School'
  AND NOT EXISTS (SELECT 1 FROM subjects t WHERE t.school_id = s.id AND t.class_level = 5 AND t.name = x.name);