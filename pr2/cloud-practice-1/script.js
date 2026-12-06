function showMessage() {

    const message = document.getElementById("message");

    message.textContent =
        "JavaScript працює. Хмарний застосунок успішно запущено!";
}

// показати / сховати текст про моделі
function toggleModels() {
    let p = document.getElementById("models");
    if (p.textContent == "") {
        p.textContent = "IaaS - оренда інфраструктури, PaaS - платформа для своїх програм, SaaS - готова програма через браузер.";
    } else {
        p.textContent = "";
    }
}
