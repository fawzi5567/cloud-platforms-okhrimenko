export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    console.log("Отримано запит:", url.pathname);

    // головна сторінка
    if (path === "/") {
      const html = `
      <!DOCTYPE html>
      <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Cloud API</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background: #f4f6f8;
            padding: 40px;
          }
          .container {
            max-width: 750px;
            margin: auto;
            background: white;
            padding: 30px;
            border-radius: 12px;
          }
          h1 { color: #f38020; }
          a {
            display: block;
            margin: 15px 0;
            font-size: 18px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Хмарний Serverless-застосунок</h1>
          <p>Практична робота №3, Охріменко Валерія</p>
          <p>Дисципліна: «Хмарні обчислення і хмарні платформи»</p>

          <h2>Мої API endpoints</h2>
          <a href="/api/info">1. Інформація про сервіс</a>
          <a href="/api/hello?name=Student">2. Персональне привітання</a>
          <a href="/api/sum?a=10&b=25">3. Хмарний калькулятор</a>
          <a href="/api/time?minutes=135">4. Хвилини в години</a>
          <a href="/api/student">5. Студент</a>
          <a href="/api/storage?used=35&limit=100">Аналіз хмарного сховища</a>
        </div>
      </body>
      </html>
      `;

      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=UTF-8" }
      });
    }

    if (path === "/api/info") {
      return jsonResponse({
        status: "ok",
        course: "Хмарні обчислення і хмарні платформи",
        technology: "Cloudflare Workers",
        model: "Serverless / FaaS",
        message: "Хмарний API успішно працює"
      });
    }

    if (path === "/api/hello") {
      const name = url.searchParams.get("name") || "Student";
      return jsonResponse({
        status: "ok",
        message: `Вітаю, ${name}!`,
        platform: "Cloudflare Workers"
      });
    }

    if (path === "/api/sum") {
      const a = Number(url.searchParams.get("a"));
      const b = Number(url.searchParams.get("b"));

      if (Number.isNaN(a) || Number.isNaN(b)) {
        return jsonResponse({
          status: "error",
          message: "Необхідно передати числа a та b"
        }, 400);
      }

      return jsonResponse({ status: "ok", a: a, b: b, result: a + b });
    }

    // варіант 8: хвилини -> години і хвилини
    if (path === "/api/time") {
      const m = url.searchParams.get("minutes");
      const minutes = Number(m);

      if (!m || !Number.isInteger(minutes) || minutes < 0) {
        return jsonResponse({
          status: "error",
          message: "minutes має бути цілим невід'ємним числом"
        }, 400);
      }

      return jsonResponse({
        status: "ok",
        minutes: minutes,
        hours: Math.floor(minutes / 60),
        rest_minutes: minutes % 60,
        text: `${Math.floor(minutes / 60)} год ${minutes % 60} хв`
      });
    }

    if (path === "/api/student") {
      return jsonResponse({
        student: "Охріменко Валерія Олександрівна",
        group: "КН-23-1",
        course: 4,
        subject: "Хмарні обчислення і хмарні платформи",
        practice: 3
      });
    }

    // захист, варіант 2: аналіз сховища
    if (path === "/api/storage") {
      const u = url.searchParams.get("used");
      const l = url.searchParams.get("limit");
      const used = Number(u);
      const limit = Number(l);

      if (!u || !l || Number.isNaN(used) || Number.isNaN(limit) || limit <= 0 || used < 0 || used > limit) {
        return jsonResponse({
          status: "error",
          message: "Некоректні параметри сховища"
        }, 400);
      }

      const percent = (used / limit) * 100;
      let message = "Достатньо вільного місця";
      if (percent >= 90) {
        message = "Критично мало вільного місця";
      } else if (percent >= 70) {
        message = "Сховище майже заповнене";
      }

      return jsonResponse({
        status: "ok",
        used: used,
        limit: limit,
        percent: Math.round(percent * 100) / 100,
        free: limit - used,
        message: message
      });
    }

    // не знайдено
    return jsonResponse({
      status: "error",
      message: "Запитаний ресурс не знайдено",
      path: path
    }, 404);
  }
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status: status,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Access-Control-Allow-Origin": "*"
    }
  });
}
