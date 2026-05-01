document.getElementById("searchAttendance").addEventListener("input", updateAttendanceDisplay);
document.getElementById("filterStatus").addEventListener("change", updateAttendanceDisplay);
document.getElementById("filterDate").addEventListener("change", updateAttendanceDisplay);

// wire buttons (call these after DOMContentLoaded)
document.getElementById("saveAttendanceBtn").addEventListener("click", saveAttendance);
document.getElementById("openBulkBtn").addEventListener("click", openBulkMark);
document.getElementById("bulkCancelBtn").addEventListener("click", () => document.getElementById("bulkModal").style.display = "none");
document.getElementById("bulkSaveBtn").addEventListener("click", saveBulkAttendance);
document.getElementById("undoLastBtn").addEventListener("click", undoLastAttendance);
document.getElementById("exportCsvBtn").addEventListener("click", exportAttendanceCSV);

window.addEventListener("DOMContentLoaded", () => {

    // Save attendance
    const saveBtn = document.getElementById("saveAttendanceBtn");
    if (saveBtn) saveBtn.addEventListener("click", saveAttendance);

    // Open bulk modal
    const bulkBtn = document.getElementById("openBulkBtn");
    if (bulkBtn) bulkBtn.addEventListener("click", openBulkMark);

    // Save bulk attendance
    const bulkSaveBtn = document.getElementById("bulkSaveBtn");
    if (bulkSaveBtn) bulkSaveBtn.addEventListener("click", saveBulkAttendance);

    // Cancel bulk modal
    const bulkCancelBtn = document.getElementById("bulkCancelBtn");
    if (bulkCancelBtn) bulkCancelBtn.addEventListener("click", closeBulkModal);

    // Undo last
    const undoBtn = document.getElementById("undoLastBtn");
    if (undoBtn && typeof undoLast === "function") {
        undoBtn.addEventListener("click", undoLast);
    }

    // Export CSV
    const exportBtn = document.getElementById("exportCsvBtn");
    if (exportBtn && typeof exportAttendanceCsv === "function") {
        exportBtn.addEventListener("click", exportAttendanceCsv);
    }

});





// ===================== DARK MODE =====================
const modeBtn = document.getElementById("modeToggle");
modeBtn.onclick = () => {
    document.body.classList.toggle("dark");
    modeBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌚";
};

// ===================== PASSWORD EYE =====================
document.getElementById("togglePass").onclick = () => {
    let pass = document.getElementById("loginPass");
    pass.type = pass.type === "password" ? "text" : "password";
};

// --------------------- utility: ensure students format ---------------------
// We will store students as array of objects: { id: "STU_xxx", name: "John Doe" }
// But for backward compatibility, if stored data is array of strings, convert it.
function getStudents() {
    let raw = JSON.parse(localStorage.getItem("students") || "[]");
    if (raw.length === 0) return [];
    // detect if already objects:
    if (typeof raw[0] === "object" && raw[0].name !== undefined) return raw;
    // otherwise convert strings -> objects
    let converted = raw.map((s, i) => {
        return { id: generateId(), name: s };
    });
    localStorage.setItem("students", JSON.stringify(converted));
    return converted;
}
function saveStudents(arr) {
    localStorage.setItem("students", JSON.stringify(arr));
}

// ===================== LOGIN =====================
function login() {
    let user = document.getElementById("loginUser").value.trim();
    let pass = document.getElementById("loginPass").value.trim();
    let storedUser = (localStorage.getItem("username") || "").trim();
    let storedPass = (localStorage.getItem("password") || "").trim();

    if (user === storedUser && pass === storedPass) {
        showScreen("dashboard");
        document.getElementById("loginMsg").style.display = "none";
        document.getElementById("loginUser").value = "";
        document.getElementById("loginPass").value = "";
    } else {
        let msg = document.getElementById("loginMsg");
        msg.style.display = "block";
        msg.textContent = "Incorrect Username or Password hehehe!";
    }
}

function forgotPassword() {
    document.getElementById("forgotModal").style.display = "block";
    document.getElementById("forgotQuestion").textContent =
        localStorage.getItem("secQuestion");
}

function closeForgotModal() {
    document.getElementById("forgotModal").style.display = "none";
}

function confirmForgotPassword() {
    let correct = localStorage.getItem("secAnswer").toLowerCase();
    let answer = document.getElementById("forgotAnswer").value.trim().toLowerCase();

    if (answer === correct) {
        localStorage.setItem("username", "admin");
        localStorage.setItem("password", "1234");
        alert("Credentials reset to: admin / 1234");
        closeForgotModal();
    } else {
        alert("Incorrect answer. Cannot reset hihihi.");
    }
}


function openChangeSecModal() {
    document.getElementById("changeSecModal").style.display = "block";
}


function closeChangeSecModal() {
    document.getElementById("changeSecModal").style.display = "none";
}


function saveNewSecurity() {
    let oldAnsInput = document.getElementById("oldSecAnswer").value.trim().toLowerCase();
    let savedOldAnswer = localStorage.getItem("secAnswer").toLowerCase();

    if (oldAnsInput !== savedOldAnswer) {
        alert("Incorrect current answer. Cannot update.");
        return;
    }

    let newQ = document.getElementById("newSecQuestion").value.trim();
    let newA = document.getElementById("newSecAnswer").value.trim();

    if (newQ === "" || newA === "") {
        alert("Fields cannot be empty!");
        return;
    }

    localStorage.setItem("secQuestion", newQ);
    localStorage.setItem("secAnswer", newA);

    alert("Security question updated!");
    closeChangeSecModal();
}



 
// ===================== NAVIGATION =====================
function showScreen(id) {
    document.querySelectorAll(".container").forEach(c => c.style.display = "none");
    document.getElementById(id).style.display = "block";
}

function logout() { showScreen("loginScreen"); stopScanner(); }
function backToDashboard() { showScreen("dashboard"); stopScanner(); }
function showAttendance() { loadStudentDropdown(); showScreen("attendanceScreen"); stopScanner();}
function showView() {
    loadAttendance();
    updateAttendanceDisplay(); // refresh search/filter
    showScreen("viewScreen");
    stopScanner();
}


function showStudents() { showScreen("studentsMenu"); stopScanner();}
function showChangePassword() { showScreen("changePassScreen"); stopScanner();}
function showRegisteredStudents() {
    loadStudents();
    generateAllQRCodes();
    showScreen("registeredScreen");
    stopScanner();
}
function backToStudents() { showScreen("studentsMenu"); stopScanner(); }

// Set default date/time on manual attendance load
function setDefaultAttendanceDate() {
    const dateInput = document.getElementById("attendanceDate");
    const timeInput = document.getElementById("attendanceTime");
    const now = new Date();
    if(dateInput) dateInput.valueAsDate = now;
    if(timeInput) timeInput.value = now.toTimeString().slice(0,5);
}



// Undo last attendance
function undoLastAttendance() {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    if(list.length) {
        list.shift(); // remove newest entry
        localStorage.setItem("attendance", JSON.stringify(list));
        loadAttendance();
        updateAttendanceDisplay();
        const msg = document.getElementById("attMsg");
        msg.style.display = "block";
        msg.textContent = "Last attendance undone!";
        setTimeout(()=>{ msg.style.display = "none"; }, 1500);
    }
}

// Initialize manual attendance enhancements
function initManualAttendance() {
    setDefaultAttendanceDate();
}


// Call this when manual attendance screen is shown
function showAttendance() {
    loadStudentDropdown();
    showScreen("attendanceScreen");
    stopScanner();
    initManualAttendance(); // new enhancements
}


// ===================== STUDENTS =====================
function generateId() {
    // simple ID generator: STU + timestamp + random
    return 'STU_' + Date.now().toString(36) + Math.random().toString(36).slice(2,6).toUpperCase();
}

function addStudent() {
    let name = document.getElementById("newStudent").value.trim();
    if (!name) return;

    let students = getStudents();
    // avoid duplicate names (optional)
    if (students.some(s => s.name.toLowerCase() === name.toLowerCase())) {
        let msg = document.getElementById("studentMsg");
        if (msg) { msg.style.display = "block"; msg.textContent = "Student already exists!"; setTimeout(()=>{msg.style.display="none"},2000); }
        return;
    }

    let newStu = { id: generateId(), name };
    students.push(newStu);
    saveStudents(students);

    // show success
    let msg = document.getElementById("studentMsg");
    if (msg) { msg.style.display = "block"; msg.textContent = "Student Added! (QR downloaded)"; setTimeout(()=>{msg.style.display="none"},2000); }

    document.getElementById("newStudent").value = "";
    loadStudents();
    loadStudentDropdown();

    // Generate QR and auto-download PNG
    generateAndDownloadQR(newStu);
}

function loadStudents() {
    let list = document.getElementById("studentList");
    if (!list) return;
    list.innerHTML = "";
    let students = getStudents();
    students.forEach((s, i) => {
        let box = document.createElement("div");
        box.className = "list-item";
        box.innerHTML = `
            <span>${s.name}</span>
            <div style="display:flex; gap:8px; align-items:center;">
              <button class="delete-btn" onclick="deleteStudent(${i})">X</button>
            </div>
        `;
        list.appendChild(box);
    });
}

function deleteStudent(index) {
    let students = getStudents();
    if (index < 0 || index >= students.length) return;
    students.splice(index, 1);
    saveStudents(students);
    loadStudents();
    loadStudentDropdown();
    generateAllQRCodes();
}

// populate dropdowns used in manual attendance & QR generator
function loadStudentDropdown() {
    let students = getStudents();
    let select = document.getElementById("attendanceStudentSelect");
    if (select) {
        select.innerHTML = "";
        students.forEach(s => {
            let opt = document.createElement("option");
            opt.value = s.id; // store id
            opt.textContent = s.name;
            select.appendChild(opt);
        });
    }
}

// ===================== ATTENDANCE =====================
// Replace old saveAttendance() with this
function saveAttendance() {
    const studentId = document.getElementById("attendanceStudentSelect").value;
    if (!studentId) { alert("Please select a student."); return; }

    const status = document.getElementById("attendanceStatus").value;
    const notes = (document.getElementById("attendanceNotes").value || "").trim();

    // date/time: use inputs if provided, else now
    const dateInput = document.getElementById("attendanceDate").value;
    const timeInput = document.getElementById("attendanceTime").value;
    const now = new Date();
    const date = dateInput ? new Date(dateInput) : now;
    if (timeInput) {
        // if time provided, set hours/minutes
        const [h,m] = timeInput.split(":").map(n => parseInt(n,10));
        date.setHours(h, m, 0, 0);
    }
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString();

    // resolve student name
    const students = getStudents();
    const student = students.find(s => s.id === studentId);
    const studentName = student ? student.name : studentId;

    const entry = {
        id: studentId,
        name: studentName,
        status,
        date: dateStr,
        time: timeStr,
        timestamp: date.getTime(),
        notes
    };

    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    list.unshift(entry);
    localStorage.setItem("attendance", JSON.stringify(list));

    // feedback
    const msg = document.getElementById("attMsg");
    if (msg) {
        msg.style.display = "block";
        msg.textContent = "Attendance saved.";
        setTimeout(() => { msg.style.display = "none"; }, 2000);
    }

    // refresh
    loadAttendance();
    updateAttendanceDisplay();
    populateDateFilter();
}


// Bulk marking: open modal and build checkbox list
// Bulk marking: open modal and build checkbox list
function openBulkMark() {
    const modal = document.getElementById("bulkModal");
    const listBox = document.getElementById("bulkStudentList");
    listBox.innerHTML = "";
    const students = getStudents();
    students.sort((a,b)=>a.name.localeCompare(b.name));
    students.forEach(s => {
        const item = document.createElement("div");
        item.className = "bulk-item";
        item.innerHTML = `
            <label><input type="checkbox" value="${s.id}"> <span>${s.name}</span></label>
            <button class="secondary-btn" onclick="showStudentHistory('${s.id}')">History</button>
        `;
        listBox.appendChild(item);
    });

    // set default bulk date/time to today
    document.getElementById("bulkDate").value = new Date().toISOString().slice(0,10);
    document.getElementById("bulkTime").value = "";
    modal.style.display = "flex";
}

// Save selected in bulk
function saveBulkAttendance() {
    const checkboxes = Array.from(document.querySelectorAll("#bulkStudentList input[type=checkbox]:checked"));
    if (checkboxes.length === 0) { alert("Select at least one student."); return; }

    const status = document.getElementById("bulkStatus").value;
    const dateVal = document.getElementById("bulkDate").value;
    const timeVal = document.getElementById("bulkTime").value;
    const baseDate = dateVal ? new Date(dateVal) : new Date();
    if (timeVal) {
        const [h,m] = timeVal.split(":").map(n=>parseInt(n,10));
        baseDate.setHours(h,m,0,0);
    }
    const dateStr = baseDate.toLocaleDateString();
    const timeStr = baseDate.toLocaleTimeString();

    let attendance = JSON.parse(localStorage.getItem("attendance") || "[]");
    const students = getStudents();
    checkboxes.forEach(cb => {
        const id = cb.value;
        const student = students.find(s=>s.id===id);
        const name = student ? student.name : id;

        // prevent duplicate for same date
        const already = attendance.some(a => a.id===id && a.date===dateStr);
        if (!already) {
            attendance.unshift({
                id, name,
                status,
                date: dateStr,
                time: timeStr,
                timestamp: baseDate.getTime(),
                notes: ""
            });
        }
    });

    localStorage.setItem("attendance", JSON.stringify(attendance));
    document.getElementById("bulkModal").style.display = "none";
    loadAttendance();
    updateAttendanceDisplay();
    populateDateFilter();
}

// Undo last saved attendance (removes the most recent entry)
function undoLastAttendance() {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    if (!list.length) { alert("No attendance to undo."); return; }
    const removed = list.shift();
    localStorage.setItem("attendance", JSON.stringify(list));
    loadAttendance();
    updateAttendanceDisplay();
    populateDateFilter();
    alert(`Removed last record: ${removed.name} • ${removed.status} • ${removed.date} ${removed.time}`);
}

// Export attendance to CSV (all records or filtered by date/status)
function exportAttendanceCSV() {
    const list = JSON.parse(localStorage.getItem("attendance") || "[]");
    if (!list.length) { alert("No records to export."); return; }

    // CSV headers
    const rows = [["id","name","status","date","time","timestamp","notes"]];
    list.forEach(r => rows.push([r.id, r.name, r.status, r.date, r.time, r.timestamp || "", r.notes || ""]));
    const csvContent = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], {type: "text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_export_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


function populateDateFilter() {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    let filter = document.getElementById("filterDate");
    if (!filter) return;

    // Get unique dates
    let dates = [...new Set(list.map(item => item.date))].sort((a,b)=> new Date(b)-new Date(a));

    // Remove old options except Today/Yesterday/All
    filter.querySelectorAll("option[data-date]").forEach(opt => opt.remove());

    dates.forEach(date => {
        const option = document.createElement("option");
        option.value = date;
        option.textContent = date;
        option.setAttribute("data-date", date);
        filter.appendChild(option);
    });
}



function loadAttendance() {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    let container = document.getElementById("attendanceList");
    if (!container) return;

    container.innerHTML = "";

    if (!list.length) {
        container.innerHTML = '<div style="text-align:center; padding:18px; color:#666;">No attendance records yet.</div>';
        return;
    }

    list.forEach(item => {
        let div = document.createElement("div");
        div.className = "attendance-item " + (item.status === "Present" ? "present" : "absent");
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <div style="font-size:12px; opacity:0.7;">${item.date} • ${item.time}</div>
            </div>
            <span>${item.status}</span>
        `;
        container.appendChild(div);
    });
}


function updateAttendanceDisplay() {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    let search = (document.getElementById("searchAttendance")?.value || "").toLowerCase();
    let filter = (document.getElementById("filterStatus")?.value || "All");
    let dateFilter = (document.getElementById("filterDate")?.value || "All");

    let container = document.getElementById("attendanceList");
    container.innerHTML = "";

    let filtered = list.filter(item => {
        let name = (item.name || "").toLowerCase();
        let status = item.status || "";
        let itemDate = item.date || "";

        // Filter by search
        let matchSearch = name.includes(search);

        // Filter by status
        let matchStatus = (filter === "All" || status === filter);

        // Filter by date
        let matchDate = false;
        if (dateFilter === "All") matchDate = true;
        else if (dateFilter === "Today") {
            let today = new Date().toLocaleDateString();
            matchDate = (itemDate === today);
        }
        else if (dateFilter === "Yesterday") {
            let yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            matchDate = (itemDate === yesterday.toLocaleDateString());
        }
        else {
            matchDate = (itemDate === dateFilter);
        }

        return matchSearch && matchStatus && matchDate;
    });

    if (!filtered.length) {
        container.innerHTML = '<div style="text-align:center; padding:18px; color:#666;">No matching records.</div>';
        return;
    }

    filtered.forEach(item => {
        let div = document.createElement("div");
        div.className = "attendance-item " + (item.status === "Present" ? "present" : "absent");
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <div style="font-size:12px; opacity:0.7;">${item.date} • ${item.time}</div>
            </div>
            <span>${item.status}</span>
        `;
        container.appendChild(div);
    });
}




function deleteAttendance(i) {
    let list = JSON.parse(localStorage.getItem("attendance") || "[]");
    list.splice(i, 1);
    localStorage.setItem("attendance", JSON.stringify(list));
    loadAttendance();
}

function clearAllAttendance() {
    localStorage.removeItem("attendance");
    loadAttendance();
}

// ===================== CHANGE PASSWORD =====================
function updateCredentials() {
    let newUser = document.getElementById("newUsername").value.trim();
    let oldPass = document.getElementById("oldPass").value.trim();
    let newPass = document.getElementById("newPass").value.trim();

    let storedUser = (localStorage.getItem("username") || "").trim();
    let storedPass = (localStorage.getItem("password") || "").trim();

    // Check old password
    if (oldPass !== storedPass) {
        alert("Current password is incorrect!");
        return;
    }

    // Update username if provided
    if (newUser.length > 0) {
        localStorage.setItem("username", newUser);
    }

    // Update password if provided
    if (newPass.length > 0) {
        localStorage.setItem("password", newPass);
    }

    // Clear inputs
    document.getElementById("newUsername").value = "";
    document.getElementById("oldPass").value = "";
    document.getElementById("newPass").value = "";

    // Show success
    let msg = document.getElementById("passMsg");
    msg.style.display = "block";
    msg.textContent = "Credentials updated successfully!";
    setTimeout(() => { msg.style.display = "none"; }, 2000);
}


// ===================== QR GENERATION =====================
// value encoded in QR: "<id>|<name>" (example: "STU_xxx|John Doe")
function generateAndDownloadQR(student) {
    try {
        const canvas = document.createElement('canvas');
        const qr = new QRious({
            element: canvas,
            value: `${student.id}|${student.name}`,
            size: 300
        });

        // automatically download PNG
        const dataURL = canvas.toDataURL("image/png");
        const link = document.createElement('a');
        link.href = dataURL;
        // filename: student name + id
        const safeName = student.name.replace(/\s+/g, '_').replace(/[^\w\-]/g,'');
        link.download = `${safeName}_${student.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (e) {
        console.error("QR generation failed", e);
    }
}

// generate and show all saved QR canvases in Registered Students screen
function generateAllQRCodes() {
    const container = document.getElementById("qrContainer");
    if (!container) return;
    container.innerHTML = "";
    const students = getStudents();
    students.forEach(stu => {
        const wrapper = document.createElement("div");
        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.alignItems = "center";
        wrapper.style.width = "120px";

        const canvas = document.createElement("canvas");
        new QRious({
            element: canvas,
            value: `${stu.id}|${stu.name}`,
            size: 110
        });

        const label = document.createElement("div");
        label.textContent = stu.name;
        label.style.fontSize = "12px";
        label.style.marginTop = "6px";
        wrapper.appendChild(canvas);
        wrapper.appendChild(label);

        // add a small download link under each QR
        const dl = document.createElement("button");
        dl.textContent = "Download";
        dl.style.marginTop = "6px";
        dl.style.padding = "6px";
        dl.style.fontSize = "12px";
        dl.onclick = () => {
            const dataURL = canvas.toDataURL("image/png");
            const link = document.createElement("a");
            link.href = dataURL;
            const safeName = stu.name.replace(/\s+/g, '_').replace(/[^\w\-]/g,'');
            link.download = `${safeName}_${stu.id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
        dl.className = "back-btn";
        dl.style.width = "100%";
        dl.style.marginTop = "6px";

        wrapper.appendChild(dl);
        container.appendChild(wrapper);
    });
}

// ===================== QR SCANNING =====================
let html5QrScanner = null;
function showQRScan() {
    // start scanner screen
    showScreen("qrScanScreen");
    document.getElementById("qrMsg").textContent = "";
    startScanner();
}

function startScanner() {
    // stop existing if any
    if (html5QrScanner) {
        // already running, don't re-init
        return;
    }

    html5QrScanner = new Html5Qrcode("qr-reader");
    const cfg = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrScanner.start(
        { facingMode: "environment" },
        cfg,
        qrMessage => {
            // when scanned, qrMessage contains the encoded string
            handleQRScan(qrMessage);
        },
        errorMessage => {
            // scanning errors are normal, ignore
        }
    ).catch(err => {
        console.error("Could not start scanner", err);
        alert("Unable to start camera. Make sure you allowed camera permission and you're using a secure context (localhost or file may be blocked on some browsers).");
    });
}

function stopScanner() {
    if (!html5QrScanner) return;
    html5QrScanner.stop().then(()=> {
        html5QrScanner.clear();
        html5QrScanner = null;
    }).catch(e => {
        console.warn("Error stopping scanner", e);
        html5QrScanner = null;
    });
}

function handleQRScan(payload) {
    const display = document.getElementById("qrMsg");
    display.textContent = "Scanned: " + payload;

    const parts = String(payload).split('|');
    const id = parts[0] || payload;
    const name = parts[1] || null;

    const students = getStudents();
    const student = students.find(s => s.id === id || s.name === payload || s.name === name);

    if (!student) {
        display.textContent = "QR not registered: " + payload;
        alert("This QR is not registered in the system.");
        return;
    }

    // Determine AM/PM type
    const now = new Date();
    const hour = now.getHours();
    const type = (hour < 12) ? "AM" : "PM";

    // Load existing attendance
    let attendance = JSON.parse(localStorage.getItem("attendance") || "[]");

    // Check if record exists for this student today & type
    const today = now.toLocaleDateString();
    const existing = attendance.find(a => a.id === student.id && a.date === today && a.type === type);
    if (existing) {
        display.textContent = `${student.name} already marked for ${type} today!`;
        return;
    }

    // Add new record
    const entry = {
        id: student.id,
        name: student.name,
        status: "Present",
        date: today,
        time: now.toLocaleTimeString(),
        type: type,
        timestamp: now.getTime()
    };
    attendance.unshift(entry);
    localStorage.setItem("attendance", JSON.stringify(attendance));

    display.textContent = `${student.name} marked PRESENT (${type})`;
    loadAttendance();
}

 

// make sure UI init functions fill dropdowns when page opens
document.addEventListener("DOMContentLoaded", () => {
    // load students and attendance lists if present
    loadStudents();
    loadStudentDropdown();
    loadAttendance();
});