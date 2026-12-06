export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders()
      });
    }

    // Головна сторінка API
    if (path === "/") {
      return jsonResponse({
        status: "ok",
        service: "Cloud Practice 6 API",
        endpoints: ["/api/tasks", "/api/stats"]
      });
    }

    // Список завдань із назвою категорії
    if (path === "/api/tasks") {
      const endpoint =
        `${env.SUPABASE_URL}/rest/v1/tasks` +
        `?select=id,title,status,priority,created_at,category:categories(name)` +
        `&order=priority.desc,created_at.desc`;

      const response = await fetch(endpoint, {
        headers: supabaseHeaders(env)
      });

      if (!response.ok) {
        return jsonResponse({
          status: "error",
          message: "Не вдалося отримати завдання",
          details: await response.text()
        }, 502);
      }

      const tasks = await response.json();
      return jsonResponse({
        status: "ok",
        count: tasks.length,
        tasks: tasks
      });
    }

    // Невелика статистика за статусами
    if (path === "/api/stats") {
      const endpoint =
        `${env.SUPABASE_URL}/rest/v1/tasks?select=status,priority`;

      const response = await fetch(endpoint, {
        headers: supabaseHeaders(env)
      });

      if (!response.ok) {
        return jsonResponse({
          status: "error",
          message: "Не вдалося отримати статистику"
        }, 502);
      }

      const tasks = await response.json();

      const stats = {
        total: tasks.length,
        new: 0,
        in_progress: 0,
        done: 0,
        high_priority: 0
      };

      for (const task of tasks) {
        if (task.status === "new") stats.new++;
        if (task.status === "in_progress") stats.in_progress++;
        if (task.status === "done") stats.done++;
        if (task.priority === 3) stats.high_priority++;
      }

      return jsonResponse({
        status: "ok",
        stats: stats
      });
    }

    return jsonResponse({
      status: "error",
      message: "Endpoint не знайдено"
    }, 404);
  }
};

function supabaseHeaders(env) {
  return {
    "apikey": env.SUPABASE_KEY,
    "Authorization": `Bearer ${env.SUPABASE_KEY}`
  };
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status: status,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      ...corsHeaders()
    }
  });
}
