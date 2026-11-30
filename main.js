"use strict";

/* ============================================================
   js/main.js — نظام إدارة النتائج (المشروع النهائي)
   الخطوة 2: كلاس Student مع التغليف (Encapsulation) وحارس الأمان
   الخطوة 3: التعامل مع الشاشة (DOM) وشبكة الأمان (Try/Catch)
   الخطوة 4: لجنة الرأفة (Filter + Map + Reduce + قوالب النصوص)
   ============================================================ */

/* ============================================================
   الخطوة 2: كلاس الطالب Student
   الحقول المخفية (#name / #grades / #attendance) لا يمكن الوصول
   إليها من خارج الكلاس، وأي إدخال خاطئ يمر عبر دوال set التي
   تعمل كـ "حارس أمان" وترمي خطأ باستخدام throw new Error.
   ============================================================ */
class Student {
  // الحقول الخاصة (Private Fields)
  #name;
  #grades;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    // الإسناد هنا يمر تلقائياً عبر دوال set أدناه (حارس الأمان)
    this.name = name;
    this.grades = [grade1, grade2, grade3];
    this.attendance = attendance;
  }

  /* ---- الاسم ---- */
  set name(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error("حقل اسم الطالب فارغ! من فضلك أدخل الاسم.");
    }
    const trimmed = String(value).trim();
    if (trimmed.length < 3) {
      throw new Error("الاسم قصير جداً! اكتب اسم الطالب كاملاً (3 أحرف على الأقل).");
    }
    this.#name = trimmed;
  }
  get name() {
    return this.#name;
  }

  /* ---- الدرجات: ثلاث درجات يجب أن تكون أرقاماً بين 0 و 100 ---- */
  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يجب إدخال درجات المواد الثلاثة كاملة!");
    }
    const clean = values.map((raw, index) => {
      if (raw === "" || raw === null || raw === undefined) {
        throw new Error(`درجة المادة رقم ${index + 1} فارغة! من فضلك أدخلها.`);
      }
      const num = Number(raw);
      if (Number.isNaN(num)) {
        throw new Error(`درجة المادة رقم ${index + 1} يجب أن تكون رقماً!`);
      }
      if (num < 0 || num > 100) {
        throw new Error(`درجة المادة رقم ${index + 1} غير صالحة (${num})! الدرجة يجب أن تكون بين 0 و 100.`);
      }
      return num;
    });
    this.#grades = clean;
  }
  get grades() {
    return [...this.#grades];
  }

  /* ---- نسبة الحضور ---- */
  set attendance(value) {
    if (value === "" || value === null || value === undefined) {
      throw new Error("حقل نسبة الحضور فارغ! من فضلك أدخل النسبة.");
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error("نسبة الحضور يجب أن تكون رقماً!");
    }
    if (num < 0 || num > 100) {
      throw new Error(`نسبة الحضور غير صالحة (${num})! النسبة يجب أن تكون بين 0 و 100.`);
    }
    this.#attendance = num;
  }
  get attendance() {
    return this.#attendance;
  }

  /* ---- المتوسط الحسابي للدرجات الثلاث ---- */
  get average() {
    const sum = this.#grades.reduce((total, grade) => total + grade, 0);
    return sum / this.#grades.length;
  }
}

/* ============================================================
   الخطوة 3: التعامل مع الشاشة (DOM) وشبكة الأمان
   ============================================================ */

// مصفوفة فارغة لتكون "سلة" حفظ الطلاب
const studentsList = [];

// الإمساك بجميع عناصر الشاشة باستخدام getElementById
const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const studentsCountBadge = document.getElementById("studentsCount");
const reportBox = document.getElementById("reportBox");
const dbListBox = document.getElementById("dbListBox");

/* ---- دالتان مساعدتان لإظهار / إخفاء صندوق رسائل الخطأ ---- */
function showError(message) {
  errorBox.textContent = "⚠ " + message;
  errorBox.classList.remove("d-none");
}
function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

/* ---- عرض قائمة الطلاب المضافين على الشاشة (بقوالب النصوص) ---- */
function renderStudentsList() {
  studentsCountBadge.textContent = String(studentsList.length);

  if (studentsList.length === 0) {
    studentsListBox.innerHTML = `<p class="text-muted small mb-0">لا يوجد طلاب مضافون بعد… أدخل بيانات الطالب واضغط "إضافة طالب".</p>`;
    return;
  }

  const cards = studentsList
    .map((student, index) => `
      <div class="student-card">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h6 class="mb-1 fw-bold">${index + 1}) ${student.name}</h6>
          <span class="badge text-bg-success">المتوسط: ${student.average.toFixed(2)}</span>
        </div>
        <div class="small text-secondary">
          الدرجات: ${student.grades.join(" | ")} &nbsp;•&nbsp; نسبة الحضور: ${student.attendance}%
        </div>
      </div>`)
    .join("");

  studentsListBox.innerHTML = cards;
}

/* ---- زر "إضافة طالب": شبكة الأمان try / catch ---- */
function addStudent() {
  clearError(); // مسح أي خطأ قديم قبل المحاولة الجديدة

  try {
    // داخل try: نأخذ القيم من حقول الإدخال ونخليق كائن (Object) من الكلاس Student
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    // إذا نجح الإنشاء (حارس الأمان لم يرمي خطأ) ندفع الكائن إلى المصفوفة
    studentsList.push(student);
    renderStudentsList();
    saveStudentToDB(student); // حفظ اختياري في قاعدة البيانات على الاستضافة

    // تفريغ حقول الإدخال
    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    // داخل catch: نعرض رسالة الخطأ داخل صندوق رسائل الخطأ على الشاشة
    // (وليس في الكونسول)
    showError(error.message);
  }
}

/* ============================================================
   الخطوة 4: لجنة الرأفة — Filter + Map + Reduce + قوالب النصوص
   ============================================================ */
function runMercyCommittee() {
  clearError();

  try {
    // لا يمكن العمل على مصفوفة فارغة
    if (studentsList.length === 0) {
      reportBox.innerHTML = `
        <div class="alert alert-secondary mb-0">
          لا يوجد طلاب في القائمة بعد… أضف طلاباً أولاً ثم فعّل لجنة الرأفة.
        </div>`;
      return;
    }

    // 1) Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
    const strugglingStudents = studentsList.filter(
      (student) => student.average >= 40 && student.average <= 49
    );

    // 2) Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const adjustedStudents = strugglingStudents.map((student) => ({
      name: student.name,
      oldAverage: student.average,
      newAverage: student.average + 5
    }));

    // 3) Reduce: جمع المتوسطات الجديدة ثم قسمتها على عددها لمعرفة
    //    المتوسط العام بعد الرأفة — مع شرط يمنع القسمة على صفر
    let generalAverageAfter = 0;
    if (adjustedStudents.length > 0) {
      const total = adjustedStudents.reduce(
        (sum, student) => sum + student.newAverage,
        0
      );
      generalAverageAfter = total / adjustedStudents.length;
    }

    // 4) الطباعة على الشاشة باستخدام قوالب النصوص ${}
    if (adjustedStudents.length === 0) {
      reportBox.innerHTML = `
        <div class="alert alert-success mb-0">
          ✅ نتيجة لجنة الرأفة: لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49) — لا حاجة لأي تعديل.
        </div>`;
      return;
    }

    const reportRows = adjustedStudents
      .map((student, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${student.name}</td>
          <td>${student.oldAverage.toFixed(2)}</td>
          <td class="fw-bold text-success">${student.newAverage.toFixed(2)}</td>
        </tr>`)
      .join("");

    reportBox.innerHTML = `
      <div class="report-card">
        <h5 class="mb-3 fw-bold">📋 التقرير النهائي للجنة الرأفة</h5>
        <p class="mb-2">
          عدد الطلاب المتعثرين:
          <span class="badge text-bg-warning">${adjustedStudents.length}</span>
        </p>
        <div class="table-responsive mb-3">
          <table class="table table-bordered table-sm align-middle mb-0 bg-white">
            <thead class="table-light">
              <tr>
                <th>#</th>
                <th>اسم الطالب</th>
                <th>المتوسط قبل الرأفة</th>
                <th>المتوسط بعد الرأفة (+5)</th>
              </tr>
            </thead>
            <tbody>${reportRows}</tbody>
          </table>
        </div>
        <p class="mb-0 fw-bold">
          المتوسط العام لدرجات الطلاب المتعثرين بعد التعديل:
          <span class="text-success">${generalAverageAfter.toFixed(2)}</span>
        </p>
      </div>`;
  } catch (error) {
    showError(error.message);
  }
}

/* ---- ربط الأزرار بالدوال (عند الضغط onclick) ---- */
addStudentBtn.addEventListener("click", addStudent);
mercyBtn.addEventListener("click", runMercyCommittee);

// يدعم زر Enter داخل النموذج أيضاً (يمنع إعادة تحميل الصفحة)
studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addStudent();
});

/* عرض الحالة الابتدائية (الصناديق فارغة) */
renderStudentsList();

/* ============================================================
   إضافة اختيارية (خارج متطلبات التكليف): حفظ الطلاب في قاعدة
   بيانات MySQL على استضافة InfinityFree عبر ملفات PHP في مجلد api.
   التطبيق يعمل بشكل كامل بدونها (مثلاً عند الفتح من الملف محلياً).
   ============================================================ */
const isHosted = location.protocol === "http:" || location.protocol === "https:";

async function saveStudentToDB(student) {
  if (!isHosted) return; // لا تحاول الحفظ عند التشغيل المحلي
  try {
    const response = await fetch("api/save_student.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: student.name,
        grade1: student.grades[0],
        grade2: student.grades[1],
        grade3: student.grades[2],
        attendance: student.attendance,
        average: student.average
      })
    });
    const data = await response.json();
    if (data.success) {
      loadDBLog(); // تحديث السجل المعروض بعد كل حفظ ناجح
    } else {
      console.info("لم يتم الحفظ في قاعدة البيانات: " + (data.message || "سبب غير معروف"));
    }
  } catch (dbError) {
    // فشل الحفظ لا يؤثر على عمل التطبيق إطلاقاً
    console.info("حفظ قاعدة البيانات غير متاح هنا — تم التجاهل: " + dbError.message);
  }
}

async function loadDBLog() {
  if (!isHosted) {
    dbListBox.innerHTML = `<p class="text-muted small mb-0">التطبيق يعمل الآن محلياً بدون قاعدة بيانات — عند رفعه على الاستضافة سيظهر سجل الطلاب المحفوظ هنا تلقائياً.</p>`;
    return;
  }
  try {
    const response = await fetch("api/get_students.php");
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || "خطأ غير معروف");
    }
    if (data.students.length === 0) {
      dbListBox.innerHTML = `<p class="text-muted small mb-0">السجل فارغ حالياً — كل طالب تضيفه سيُحفظ هنا تلقائياً.</p>`;
      return;
    }
    const rows = data.students
      .map((s) => `
        <tr>
          <td>${s.name}</td>
          <td>${Number(s.grade1)}</td>
          <td>${Number(s.grade2)}</td>
          <td>${Number(s.grade3)}</td>
          <td>${Number(s.attendance)}%</td>
          <td>${Number(s.average).toFixed(2)}</td>
          <td class="text-secondary small">${s.created_at}</td>
        </tr>`)
      .join("");
    dbListBox.innerHTML = `
      <div class="table-responsive">
        <table class="table table-striped table-sm align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>الاسم</th><th>م1</th><th>م2</th><th>م3</th>
              <th>الحضور</th><th>المتوسط</th><th>التاريخ</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  } catch (dbError) {
    dbListBox.innerHTML = `<p class="text-muted small mb-0">قاعدة البيانات غير متاحة في هذا الوضع — التطبيق يعمل بشكل طبيعي بدونها.</p>`;
  }
}

/* تحميل السجل المحفوظ عند فتح الصفحة (على الاستضافة فقط) */
loadDBLog();
