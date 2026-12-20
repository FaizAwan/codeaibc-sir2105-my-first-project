import json, os
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, session, flash, send_file
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder=".", static_url_path="")
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-me")
db_uri = os.environ.get("DATABASE_URL", "sqlite:///sabakshelf.db")
if db_uri.startswith("postgres://"):
    db_uri = db_uri.replace("postgres://", "postgresql://", 1)
app.config["SQLALCHEMY_DATABASE_URI"] = db_uri
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

# ---------- Models ----------
class School(db.Model):
    __tablename__ = "schools"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, server_default=db.func.current_timestamp())

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    school_id = db.Column(db.Integer, db.ForeignKey("schools.id"), nullable=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(190), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="student")  # superadmin/teacher/student
    class_level = db.Column(db.Integer)

class Subject(db.Model):
    __tablename__ = "subjects"
    id = db.Column(db.Integer, primary_key=True)
    school_id = db.Column(db.Integer, db.ForeignKey("schools.id"), nullable=False)
    class_level = db.Column(db.Integer, nullable=False)
    name = db.Column(db.String(80), nullable=False)
    icon = db.Column(db.String(30), default="book")
    chapters_count = db.Column(db.Integer, default=0)

class Chapter(db.Model):
    __tablename__ = "chapters"
    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(db.Integer, db.ForeignKey("subjects.id"), nullable=False)
    title = db.Column(db.String(160), nullable=False)
    video_min = db.Column(db.Integer, default=0)
    has_video = db.Column(db.Boolean, default=True)
    has_pdf = db.Column(db.Boolean, default=False)
    has_quiz = db.Column(db.Boolean, default=False)

class QuizQuestion(db.Model):
    __tablename__ = "quiz_questions"
    id = db.Column(db.Integer, primary_key=True)
    chapter_id = db.Column(db.Integer, db.ForeignKey("chapters.id"), nullable=False)
    question = db.Column(db.Text, nullable=False)
    options = db.Column(db.Text, nullable=False)  # JSON list
    answer = db.Column(db.Integer, nullable=False)

    def opts(self):
        return json.loads(self.options)

class QuizAttempt(db.Model):
    __tablename__ = "quiz_attempts"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    chapter_id = db.Column(db.Integer, db.ForeignKey("chapters.id"), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    taken_at = db.Column(db.DateTime, server_default=db.func.current_timestamp())

# ---------- Auth helpers ----------
def current_user():
    uid = session.get("uid")
    return db.session.get(User, uid) if uid else None

@app.context_processor
def inject_user():
    return {"current_user": current_user()}

def login_required(f):
    @wraps(f)
    def w(*a, **k):
        if not current_user():
            return redirect(url_for("login"))
        return f(*a, **k)
    return w

def admin_required(f):
    @wraps(f)
    def w(*a, **k):
        u = current_user()
        if not u:
            return redirect(url_for("login"))
        if u.role != "superadmin":
            flash("Sirf super admin yahan ja sakta hai.", "error")
            return redirect(url_for("dashboard"))
        return f(*a, **k)
    return w

# ---------- Seed (demo school + super admin) ----------
SUBJECTS = {
    3:[("book","English",12),("calc","Mathematics",14),("flask","Science",10),("globe","Social Studies",9),("laptop","Computer",8),("moon","Islamiat",10)],
    4:[("book","English",13),("calc","Mathematics",15),("flask","Science",11),("globe","Social Studies",10),("laptop","Computer",9),("moon","Islamiat",10)],
    5:[("book","English",14),("calc","Mathematics",15),("flask","Science",12),("globe","Social Studies",11),("laptop","Computer",9),("moon","Islamiat",10)],
    6:[("book","English",14),("calc","Mathematics",16),("flask","Science",13),("landmark","History",10),("map","Geography",10),("laptop","Computer",10)],
    7:[("book","English",14),("calc","Mathematics",16),("flask","Science",14),("landmark","History",11),("map","Geography",10),("laptop","Computer",10)]
}
CHAPTERS = {
    ("Science",5):[
        ("Living things and their homes",12,True,True,True),
        ("Plants make their own food",9,True,True,False),
        ("Water, air and weather",14,True,False,True),
        ("Simple machines around us",11,True,True,True)
    ],
    ("Mathematics",5):[
        ("Place value to millions",8,True,True,True),
        ("Adding decimals",10,True,True,False),
        ("Area of rectangles",12,True,False,True)
    ]
}
QUESTIONS = {
    "Living things and their homes":[
        ("Which one is a living thing?",["A rock","A mango tree","A river","A cloud"],1),
        ("What do all living things need to stay alive?",["Money","Food and water","Plastic","Sunscreen"],1),
        ("Where does a fish make its home?",["In a nest","In water","In a burrow","On a leaf"],1),
        ("A habitat is the place where a living thing...",["Sleeps only once","Lives and finds food","Goes on holiday","Is kept in a museum"],1),
        ("Which animal lives in a burrow?",["Rabbit","Parrot","Whale","Butterfly"],0)
    ],
    "Place value to millions":[
        ("What is the place value of 7 in 4,732?",["Hundreds","Tens","Thousands","Ones"],0),
        ("Which number is the largest?",["5,209","5,290","5,092","5,920"],3),
        ("4,000 + 300 + 2 equals:",["4,320","4,302","4,203","4,230"],1)
    ],
    "Area of rectangles":[
        ("Area of a rectangle 5 cm by 3 cm is:",["8 sq cm","15 sq cm","16 sq cm","15 cm"],1),
        ("Which unit fits area?",["cm","sq cm","cm cubes","grams"],1),
        ("A square with side 4 cm has area:",["8 sq cm","12 sq cm","16 sq cm","20 sq cm"],2)
    ]
}

def ensure_seed():
    db.create_all()
    if not User.query.filter_by(role="superadmin").first():
        admin = User(name="Super Admin", email="admin@sabakshelf.com",
                     password_hash=generate_password_hash(os.environ.get("ADMIN_PASSWORD", "admin123")),
                     role="superadmin")
        db.session.add(admin)
    school = School.query.filter_by(name="Demo School").first()
    if not school:
        school = School(name="Demo School")
        db.session.add(school)
        db.session.flush()
    if not Subject.query.filter_by(school_id=school.id).first():
        for cls, subs in SUBJECTS.items():
            for icon, name, count in subs:
                db.session.add(Subject(school_id=school.id, class_level=cls, name=name, icon=icon, chapters_count=count))
        db.session.flush()
        for (subj, cls), chs in CHAPTERS.items():
            s = Subject.query.filter_by(school_id=school.id, class_level=cls, name=subj).first()
            for title, vmin, hv, hp, hq in chs:
                ch = Chapter(subject_id=s.id, title=title, video_min=vmin, has_video=hv, has_pdf=hp, has_quiz=hq)
                db.session.add(ch)
                db.session.flush()
                for q, opts, ans in QUESTIONS.get(title, []):
                    db.session.add(QuizQuestion(chapter_id=ch.id, question=q,
                                                options=json.dumps(opts), answer=ans))
    if not User.query.filter_by(email="teacher@demo.school").first():
        db.session.add(User(school_id=school.id, name="Ayesha Khan (Teacher)", email="teacher@demo.school",
                            password_hash=generate_password_hash("demo123"), role="teacher", class_level=5))
    if not User.query.filter_by(email="student@demo.school").first():
        db.session.add(User(school_id=school.id, name="Bilal Ahmed", email="student@demo.school",
                            password_hash=generate_password_hash("demo123"), role="student", class_level=5))
    db.session.commit()

with app.app_context():
    ensure_seed()

# ---------- Public ----------
@app.route("/")
def home():
    return send_file("index.html")

@app.route("/login", methods=["GET", "POST"])
def login():
    if current_user():
        return redirect(url_for("dashboard"))
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        pw = request.form.get("password", "")
        u = User.query.filter_by(email=email).first()
        if u and check_password_hash(u.password_hash, pw):
            session["uid"] = u.id
            return redirect(url_for("admin" if u.role == "superadmin" else "dashboard"))
        flash("Email ya password ghalat hai.", "error")
    return render_template("login.html")

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

# ---------- Teacher / Student ----------
@app.route("/dashboard")
@login_required
def dashboard():
    u = current_user()
    attempts = QuizAttempt.query.filter_by(user_id=u.id).order_by(QuizAttempt.taken_at.desc()).limit(10).all()
    rows = []
    for a in attempts:
        ch = db.session.get(Chapter, a.chapter_id)
        rows.append({"chapter": ch.title if ch else "Chapter", "score": a.score, "total": a.total,
                     "pct": round(a.score * 100 / a.total) if a.total else 0})
    students = []
    if u.role == "teacher" and u.school_id:
        mates = User.query.filter_by(school_id=u.school_id, role="student", class_level=u.class_level).all()
    else:
        mates = User.query.filter_by(school_id=u.school_id, role="student", class_level=u.class_level).all() if u.school_id else []
    for m in mates:
        ats = QuizAttempt.query.filter_by(user_id=m.id).all()
        pct = round(sum(a.score * 100 / a.total for a in ats) / len(ats)) if ats else 0
        students.append({"name": m.name, "cls": m.class_level, "pct": pct, "quizzes": len(ats)})
    avg = round(sum(r["pct"] for r in rows) / len(rows)) if rows else 0
    best = max((r["pct"] for r in rows), default=0)
    return render_template("dashboard.html", attempts=rows, students=students, avg=avg, best=best)

@app.route("/library")
@login_required
def library():
    u = current_user()
    cls = request.args.get("cls", type=int) or (u.class_level or 5)
    subj = request.args.get("subj")
    school_id = u.school_id
    subjects = Subject.query.filter_by(school_id=school_id, class_level=cls).order_by(Subject.name).all()
    chapters, subject = [], None
    if subj:
        subject = Subject.query.filter_by(school_id=school_id, class_level=cls, name=subj).first()
        if subject:
            chapters = Chapter.query.filter_by(subject_id=subject.id).order_by(Chapter.id).all()
    return render_template("library.html", cls=cls, subjects=subjects, subject=subject, chapters=chapters)

@app.route("/quiz/<int:cid>", methods=["GET", "POST"])
@login_required
def quiz(cid):
    ch = db.session.get(Chapter, cid)
    if not ch:
        return redirect(url_for("library"))
    qs = QuizQuestion.query.filter_by(chapter_id=cid).order_by(QuizQuestion.id).all()
    subject = db.session.get(Subject, ch.subject_id)
    result = None
    if request.method == "POST":
        score = 0
        for q in qs:
            if request.form.get(f"q{q.id}") == str(q.answer):
                score += 1
        db.session.add(QuizAttempt(user_id=current_user().id, chapter_id=cid, score=score, total=len(qs)))
        db.session.commit()
        result = {"score": score, "total": len(qs), "pct": round(score * 100 / len(qs)) if qs else 0}
    return render_template("quiz.html", ch=ch, qs=qs, subject=subject, result=result)

# ---------- Super Admin ----------
@app.route("/admin")
@admin_required
def admin():
    schools = School.query.order_by(School.name).all()
    school_rows = []
    for s in schools:
        school_rows.append({
            "s": s,
            "users": User.query.filter_by(school_id=s.id).count(),
            "chapters": db.session.query(Chapter).join(Subject).filter(Subject.school_id == s.id).count()
        })
    users = User.query.order_by(User.role, User.name).all()
    attempts = db.session.query(QuizAttempt, User, Chapter)\
        .join(User, QuizAttempt.user_id == User.id)\
        .join(Chapter, QuizAttempt.chapter_id == Chapter.id)\
        .order_by(QuizAttempt.taken_at.desc()).limit(12).all()
    return render_template("admin.html", school_rows=school_rows, users=users, attempts=attempts)

@app.route("/admin/school/add", methods=["POST"])
@admin_required
def admin_school_add():
    name = request.form.get("name", "").strip()
    if name and not School.query.filter_by(name=name).first():
        db.session.add(School(name=name))
        db.session.commit()
        flash(f"School '{name}' added.", "ok")
    else:
        flash("School name missing or already exists.", "error")
    return redirect(url_for("admin"))

@app.route("/admin/school/<int:sid>/delete", methods=["POST"])
@admin_required
def admin_school_delete(sid):
    s = db.session.get(School, sid)
    if s:
        uids = [u.id for u in User.query.filter_by(school_id=sid).all()]
        if uids:
            QuizAttempt.query.filter(QuizAttempt.user_id.in_(uids)).delete(synchronize_session=False)
        User.query.filter_by(school_id=sid).delete(synchronize_session=False)
        sids = [x.id for x in Subject.query.filter_by(school_id=sid).all()]
        if sids:
            cids = [c.id for c in Chapter.query.filter(Chapter.subject_id.in_(sids)).all()]
            if cids:
                QuizQuestion.query.filter(QuizQuestion.chapter_id.in_(cids)).delete(synchronize_session=False)
            Chapter.query.filter(Chapter.subject_id.in_(sids)).delete(synchronize_session=False)
        Subject.query.filter_by(school_id=sid).delete(synchronize_session=False)
        db.session.delete(s)
        db.session.commit()
        flash("School and its data deleted.", "ok")
    return redirect(url_for("admin"))

@app.route("/admin/user/add", methods=["POST"])
@admin_required
def admin_user_add():
    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip().lower()
    pw = request.form.get("password", "")
    role = request.form.get("role", "student")
    if role not in ("teacher", "student"):
        role = "student"
    cls = request.form.get("class_level", type=int)
    sid = request.form.get("school_id", type=int)
    if name and email and len(pw) >= 6 and not User.query.filter_by(email=email).first():
        db.session.add(User(school_id=sid, name=name, email=email,
                            password_hash=generate_password_hash(pw), role=role, class_level=cls))
        db.session.commit()
        flash(f"User '{name}' added.", "ok")
    else:
        flash("Check the fields: password at least 6 characters, email unique.", "error")
    return redirect(url_for("admin"))

@app.route("/admin/user/<int:uid>/delete", methods=["POST"])
@admin_required
def admin_user_delete(uid):
    u = db.session.get(User, uid)
    if u and u.role != "superadmin":
        QuizAttempt.query.filter_by(user_id=uid).delete(synchronize_session=False)
        db.session.delete(u)
        db.session.commit()
        flash("User deleted.", "ok")
    return redirect(url_for("admin"))

@app.errorhandler(500)
def server_error(e):
    return render_template("login.html", error="Something went wrong on our side. Please try again."), 500

if __name__ == "__main__":
    app.run(debug=True)