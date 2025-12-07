// script.js

// =====================
// تسجيل الدخول وحفظ البيانات
// =====================
function saveUser() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  if (!name || !email) {
    alert("أدخل اسمك وإيميلك");
    return;
  }
  localStorage.setItem("user", JSON.stringify({ name, email }));
  window.location.href = "EX.html";
}

// =====================
// التحقق من تسجيل الدخول
// =====================
function checkLogin() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    alert("يجب تسجيل الدخول أولاً");
    window.location.href = "index.html";
  }
}

// =====================
// Timer 20 min
// =====================
let timerInterval;
function startTimer(duration, display) {
  let timer = duration,
    minutes,
    seconds;
  timerInterval = setInterval(() => {
    minutes = String(parseInt(timer / 60, 10)).padStart(2, "0");
    seconds = String(parseInt(timer % 60, 10)).padStart(2, "0");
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

  const form = document.querySelector("form");
  const savedAnswers = JSON.parse(localStorage.getItem(language + "_answers")) || {};

  // تحميل الإجابات المحفوظة
  if (Object.keys(savedAnswers).length) {
    for (const [q, val] of Object.entries(savedAnswers)) {
      const inputs = form.querySelectorAll(`input[name="${q}"]`);
      inputs.forEach((input) => {
        if (input.parentElement.textContent.trim() === val) {
          input.checked = true;
        }
      });
    }
  }

  // حفظ الإجابات عند التغيير
  form.addEventListener("change", (e) => {
    if (e.target.name && e.target.checked) {
      const answers = JSON.parse(localStorage.getItem(language + "_answers")) || {};
      answers[e.target.name] = e.target.parentElement.textContent.trim();
      localStorage.setItem(language + "_answers", JSON.stringify(answers));
    }
  });

  // المؤقت
  const twentyMinutes = 20 * 60;
  const display = document.createElement("div");
  display.style.fontSize = "20px";
  display.style.marginBottom = "15px";
  display.style.color = "#58a6ff";
  display.textContent = "20:00";
  form.parentElement.insertBefore(display, form);
  startTimer(twentyMinutes, display);
}

// =====================
// مفتاح الإجابات مطابق للنصوص في HTML
// =====================
const answerKey = {
  cpp: {
    q1: "int",
    q2: "أداة طباعة على الشاشة",
    q3: "8",
    q4: "cout",
    q5: "function",
    q6: "مقارنة بين قيمتين",
    q7: "[]",
    q8: "012",
    q9: "البرمجة كائنية التوجه",
    q10: "iostream",
  },
  java: {
    q1: "نقطة بداية البرنامج",
    q2: "Java Virtual Machine",
    q3: 'System.out.print("Hello");',
    q4: "String",
    q5: "class يمكنه إنشاء object",
    q6: "متغير أو دالة مشتركة لكل الكائنات",
    q7: "دالة لإنشاء الكائن",
    q8: "7",
    q9: "[]",
    q10: "إعادة قيمة",
  },
  python: {
    q1: "تطبع على الشاشة",
    q2: "float",
    q3: 'print("Hello")',
    q4: "x = 5",
    q5: "تعيد طول قائمة أو نص",
    q6: "for i in range(1,6):",
    q7: "list قابلة للتغيير، tuple ثابتة",
    q8: "def f(): return x",
    q9: "x=5",
    q10: "print(nums[0])",
  },
};

// =====================
// إنهاء الاختبار وتصحيح الدرجات
// =====================
function finishExam() {
  clearInterval(timerInterval);

  const user = JSON.parse(localStorage.getItem("user"));
  const language = document.title.includes("C++")
    ? "cpp"
    : document.title.includes("Java")
    ? "java"
    : "python";

  const answers = JSON.parse(localStorage.getItem(language + "_answers")) || {};
  let score = 0;

  for (let q in answerKey[language]) {
    if (answers[q] && answers[q].trim() === answerKey[language][q]) {
      score++;
    }
  }

  const now = new Date();
  const result = {
    name: user.name,
    email: user.email,
    language,
    score,
    time: now.toLocaleString(),
  };

  const allResults = JSON.parse(localStorage.getItem("all_results")) || [];
  allResults.push(result);
  localStorage.setItem("all_results", JSON.stringify(allResults));
  localStorage.setItem("result", JSON.stringify(result));

  alert(
    `تم الانتهاء!\nالاسم: ${user.name}\nالإيميل: ${user.email}\nاللغة: ${language}\nالنتيجة: ${score}/10`
  );

  localStorage.removeItem(language + "_answers");
  localStorage.removeItem("user");

  window.location.href = "index.html";
}

// =====================
// منع الخروج أثناء الامتحان
// =====================
window.addEventListener("beforeunload", function (e) {
  if (
    document.title.includes("C++") ||
    document.title.includes("Java") ||
    document.title.includes("Python")
  ) {
    e.preventDefault();
    e.returnValue = "";
  }
});
