// script.js

// =====================
// تسجيل الدخول وحفظ البيانات
// =====================
function saveUser() {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  if (!name || !email) {
    alert('أدخل اسمك وإيميلك');
    return;
  }
  localStorage.setItem('user', JSON.stringify({ name, email }));
  window.location.href = "EX.html"; // الانتقال لاختيار اللغة
}

// =====================
// التحقق من تسجيل الدخول قبل أي اختبار
// =====================
function checkLogin() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    alert('يجب تسجيل الدخول أولاً');
    window.location.href = "login.html";
  }
}

// =====================
// Timer 20 دقيقة لكل اختبار
// =====================
let timerInterval;
function startTimer(duration, display) {
  let timer = duration, minutes, seconds;
  timerInterval = setInterval(() => {
    minutes = parseInt(timer / 60, 10);
    seconds = parseInt(timer % 60, 10);
    minutes = minutes < 10 ? "0" + minutes : minutes;
    seconds = seconds < 10 ? "0" + seconds : seconds;
    display.textContent = `${minutes}:${seconds}`;
    if (--timer < 0) {
      clearInterval(timerInterval);
      alert("انتهى الوقت!");
      finishExam();
    }
  }, 1000);
}

// =====================
// إعداد أسئلة + حفظ الإجابات
// =====================
function setupExam(language) {
  checkLogin();
  const form = document.querySelector('form');
  const savedAnswers = JSON.parse(localStorage.getItem(language + "_answers")) || {};
  
  if (Object.keys(savedAnswers).length) {
    for (const [q, val] of Object.entries(savedAnswers)) {
      const inputs = form.querySelectorAll(`input[name=${q}]`);
      inputs.forEach(input => {
        if (input.parentElement.textContent.trim() === val) {
          input.checked = true;
        }
      });
    }
  }

  form.addEventListener('change', (e) => {
    const answers = JSON.parse(localStorage.getItem(language + "_answers")) || {};
    if (e.target.name && e.target.checked) {
      answers[e.target.name] = e.target.parentElement.textContent.trim();
      localStorage.setItem(language + "_answers", JSON.stringify(answers));
    }
  });

  // بدء المؤقت
  const twentyMinutes = 20 * 60; // 20 دقيقة
  const display = document.createElement('div');
  display.style.fontSize = '20px';
  display.style.marginBottom = '15px';
  display.style.color = '#58a6ff';
  display.textContent = "20:00";
  form.parentElement.insertBefore(display, form);
  startTimer(twentyMinutes, display);
}

// =====================
// مفتاح الإجابات
// =====================
const answerKey = {
  cpp: {
    q1: "int", q2: "أداة طباعة على الشاشة", q3: "8", q4: "cout",
    q5: "function", q6: "مقارنة بين قيمتين", q7: "[]", q8: "012",
    q9: "البرمجة كائنية التوجه", q10: "iostream"
  },
  java: {
    q1: "نقطة بداية البرنامج", q2: "Java Virtual Machine", q3: "System.out.print(\"Hello\");",
    q4: "String", q5: "class يمكنه إنشاء object", q6: "متغير أو دالة مشتركة لكل الكائنات",
    q7: "دالة لإنشاء الكائن", q8: "7", q9: "[]", q10: "إعادة قيمة"
  },
  python: {
    q1: "تطبع على الشاشة", q2: "float", q3: "print(\"Hello\")", q4: "x = 5",
    q5: "تعيد طول قائمة أو نص", q6: "for i in range(1,6):", q7: "list قابلة للتغيير، tuple ثابتة",
    q8: "def f(): return x", q9: "x=5", q10: "print(nums[0])"
  }
};

// =====================
// إنهاء الاختبار وحساب النتيجة
// =====================
function finishExam() {
  clearInterval(timerInterval);
  const user = JSON.parse(localStorage.getItem('user'));
  const language = document.title.includes("C++") ? "cpp" :
                   document.title.includes("Java") ? "java" :
                   "python";

  const answers = JSON.parse(localStorage.getItem(language + "_answers")) || {};
  let score = 0;
  for (let q in answerKey[language]) {
    if (answers[q] === answerKey[language][q]) score++;
  }

  const now = new Date();
  const result = {
    name: user.name,
    email: user.email,
    language,
    score,
    time: now.toLocaleString()
  };

  // حفظ النتيجة في all_results
  const allResults = JSON.parse(localStorage.getItem('all_results')) || [];
  allResults.push(result);
  localStorage.setItem('all_results', JSON.stringify(allResults));

  // حفظ النتيجة الحالية للعرض المباشر
  localStorage.setItem('result', JSON.stringify(result));

  // عرض النتيجة
  alert(`تم الانتهاء!\nالاسم: ${user.name}\nالإيميل: ${user.email}\nاللغة: ${language}\nالدرجة: ${score}/10`);

  // مسح بيانات الاختبار الحالي للبدء من جديد
  localStorage.removeItem(language + "_answers");
  localStorage.removeItem('user');

  // إعادة توجيه المستخدم لصفحة تسجيل الدخول
  window.location.href = "login.html";
}

// =====================
// منع الخروج أثناء الاختبار
// =====================
window.addEventListener('beforeunload', function (e) {
  if (document.title.includes("اختبار")) {
    e.preventDefault();
    e.returnValue = '';
  }
});
