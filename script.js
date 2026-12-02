
const tabs = document.querySelectorAll(".type-button");

const forms = document.querySelectorAll(".content-form");

const qrCanvas = document.getElementById("qr-canvas");

const generateBtn = document.getElementById("generate-btn");

const downloadBtn = document.getElementById("download-btn");

const copyBtn = document.getElementById("copy-btn");

const qrColor = document.getElementById("qr-color");

const bgColor = document.getElementById("bg-color");

const qrSize = document.getElementById("qr-size");

const sizeLabel = document.getElementById("size-label");

const dimensionValue = document.getElementById("dimension-value");

const qrStatus = document.getElementById("qr-status");

let selectedType = "url";

let generatedContent = "";


// 1. SWITCH CONTENT TYPE

tabs.forEach((tab) => {

    tab.addEventListener("click", () => {

        tabs.forEach((item) => {
            item.classList.remove("active");
        });

        tab.classList.add("active");

        selectedType = tab.dataset.type;

        forms.forEach((form) => {
            form.classList.add("hidden");
        });

        document.getElementById(
            selectedType + "-form"
        ).classList.remove("hidden");

    });

});


// 2. SIZE CONTROLLER

qrSize.addEventListener("input", () => {

    sizeLabel.textContent = qrSize.value + " PX";

    dimensionValue.textContent =
        qrSize.value + " × " + qrSize.value;

});


// 3. COLOR PRESETS

const presets = document.querySelectorAll(".preset");

presets.forEach((preset) => {

    preset.addEventListener("click", () => {

        presets.forEach((item) => {
            item.classList.remove("active");
        });

        preset.classList.add("active");

        qrColor.value = preset.dataset.fg;

        bgColor.value = preset.dataset.bg;

    });

});


// 4. GET CONTENT

function getQRContent() {

    if (selectedType === "url") {

        return document.getElementById("url-input").value.trim();

    }

    if (selectedType === "text") {

        return document.getElementById("text-input").value.trim();

    }

    if (selectedType === "wifi") {

        const ssid = document.getElementById("wifi-ssid").value.trim();

        const password = document.getElementById("wifi-password").value;

        const security = document.getElementById("wifi-security").value;

        if (!ssid) return "";

        function escapeWifi(value) {
            return value.replace(/[\\;,":]/g, "\\$&");
        }

        return `WIFI:T:${security};S:${escapeWifi(ssid)};P:${escapeWifi(password)};;`;

    }

    if (selectedType === "contact") {

        const name = document.getElementById("contact-name").value.trim();

        const phone = document.getElementById("contact-phone").value.trim();

        const email = document.getElementById("contact-email").value.trim();

        if (!name) return "";

        const escapeVcard = value =>
            value.replace(/([\\;,])/g, "\\$1")
                 .replace(/\n/g, "\\n");

        return [
            "BEGIN:VCARD",
            "VERSION:3.0",
            `FN:${escapeVcard(name)}`,
            phone ? `TEL:${escapeVcard(phone)}` : "",
            email ? `EMAIL:${escapeVcard(email)}` : "",
            "END:VCARD"
        ].filter(Boolean).join("\n");

    }

    return "";

}


// 5. GENERATE QR CODE

generateBtn.addEventListener("click", () => {

    const content = getQRContent();

    if (!content) {

        alert("Please enter your content first!");

        return;

    }

    if (typeof QRCode === "undefined") {

        alert("QR library could not load. Check your internet connection.");

        return;

    }

    generatedContent = content;

    qrCanvas.innerHTML = "";

    const size = Number(qrSize.value);

    new QRCode(qrCanvas, {

        text: content,

        width: size,

        height: size,

        colorDark: qrColor.value,

        colorLight: bgColor.value,

        correctLevel: QRCode.CorrectLevel.H

    });

    qrStatus.textContent = "GENERATED";

    downloadBtn.disabled = false;

    copyBtn.disabled = false;

});


// 6. DOWNLOAD QR CODE

downloadBtn.addEventListener("click", () => {

    const qrImage = qrCanvas.querySelector("img");

    const qrGeneratedCanvas = qrCanvas.querySelector("canvas");

    let imageURL = "";

    if (qrGeneratedCanvas) {

        imageURL = qrGeneratedCanvas.toDataURL("image/png");

    } else if (qrImage) {

        imageURL = qrImage.src;

    }

    if (!imageURL) return;

    const link = document.createElement("a");

    link.href = imageURL;

    link.download = "QR-Lab-Code.png";

    link.click();

});


// 7. COPY CONTENT

copyBtn.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(generatedContent);

        copyBtn.textContent = "COPIED!";

        setTimeout(() => {

            copyBtn.textContent = "COPY CONTENT";

        }, 1500);

    } catch (error) {

        alert("Could not copy content. Please try again.");

    }

});
