// ==================================
// MODERN SETU - SUPABASE CONNECTION + AUTH
// The publishable key is meant to be public. Real protection comes from the
// Row Level Security rules in setup.sql, so always run that file.
// ==================================
const supabaseUrl = 'https://awfgunaujjkmufawnoxo.supabase.co';
const supabaseKey = 'sb_publishable_e6lJILscF3wLmFAyj8ij2Q_SoRfQhc1';

if (!window.supabase) {
    throw new Error('Supabase library is not loaded!');
}
const db = window.supabase.createClient(supabaseUrl, supabaseKey);

const MSG_BASE = "text-center text-sm mt-4 ";
const MSG_CLS = { ok: "text-green-600", bad: "text-red-600", info: "text-gray-600" };
function authSay(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.className = MSG_BASE + MSG_CLS[kind || "info"];
}
function friendly(err) {
    const m = String((err && err.message) || err || "Something went wrong.");
    if (/invalid login credentials/i.test(m)) return "Wrong email or password.";
    if (/rate limit|too many|seconds/i.test(m)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/token has expired|invalid.*(token|otp)|otp.*(expired|invalid)/i.test(m)) return "That code is wrong or has expired. Please try again.";
    return m;
}
function busy(btn, on) { if (btn) btn.disabled = !!on; }
const ROLES = ["student", "teacher", "creator", "institute", "mentor"];

// Counts down on a "Resend code" button so people do not press it again and again.
function startCooldown(btn, secs) {
    if (!btn) return;
    const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    clearInterval(btn._t);
    let left = secs;
    btn.disabled = true; btn.textContent = label + " (" + left + "s)";
    btn._t = setInterval(function () {
        left--;
        if (left <= 0) { clearInterval(btn._t); btn.disabled = false; btn.textContent = label; }
        else btn.textContent = label + " (" + left + "s)";
    }, 1000);
}

// ==================================
// 1. SIGNUP - STEP 1: SEND OTP (name + email + role)
// ==================================
const signupForm = document.getElementById("signupForm");
let signupEmail = "";
let signupFullName = "";
let signupRole = "student";
const roleSelect = document.getElementById("role");
if (roleSelect && new URLSearchParams(location.search).get("role") === "teacher") roleSelect.value = "teacher";

if (signupForm) {
    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const message = document.getElementById("message");
        const btn = document.getElementById("sendOtpBtn");

        signupFullName = document.getElementById("fullName").value.trim();
        signupRole = roleSelect && ROLES.includes(roleSelect.value) ? roleSelect.value : "student";
        signupEmail = document.getElementById("signupEmail").value.trim().toLowerCase();

        if (signupFullName.length < 2 || signupFullName.length > 60) return authSay(message, "Please enter your full name (2 to 60 characters).", "bad");

        authSay(message, "Sending OTP...", "info");
        busy(btn, true);
        try {
            const { error } = await db.auth.signInWithOtp({
                email: signupEmail,
                options: { shouldCreateUser: true, data: { full_name: signupFullName, role: signupRole } }
            });
            if (error) throw error;
            signupForm.classList.add("hidden");
            document.getElementById("verifyForm").classList.remove("hidden");
            authSay(message, "OTP sent! Please check your email (and spam folder).", "ok");
            startCooldown(document.getElementById("resendBtn"), 60);
        } catch (error) {
            authSay(message, friendly(error), "bad");
        } finally {
            busy(btn, false);
        }
    });
}

// ==================================
// 2. SIGNUP - STEP 2: VERIFY OTP
// ==================================
const verifyForm = document.getElementById("verifyForm");

if (verifyForm) {
    verifyForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const message = document.getElementById("message");
        const btn = verifyForm.querySelector("button[type=submit]");
        const token = document.getElementById("otp").value.trim();

        if (!signupEmail) return authSay(message, "Please reload the page and start again.", "bad");
        authSay(message, "Verifying OTP...", "info");
        busy(btn, true);
        try {
            const { data, error } = await db.auth.verifyOtp({ email: signupEmail, token: token, type: "email" });
            if (error) throw error;
            if (!data.user || !data.session) throw new Error("OTP verification did not create a session.");
            verifyForm.classList.add("hidden");
            document.getElementById("accountForm").classList.remove("hidden");
            authSay(message, "Email verified! Create your username and password.", "ok");
        } catch (error) {
            authSay(message, friendly(error), "bad");
        } finally {
            busy(btn, false);
        }
    });
}

// ---- Resend the code / change the email (step 2) ----
const resendBtn = document.getElementById("resendBtn");
if (resendBtn) {
    resendBtn.addEventListener("click", async function () {
        const message = document.getElementById("message");
        if (!signupEmail) return authSay(message, "Please reload the page and start again.", "bad");
        resendBtn.disabled = true;
        authSay(message, "Sending a new code...", "info");
        try {
            const { error } = await db.auth.signInWithOtp({
                email: signupEmail,
                options: { shouldCreateUser: true, data: { full_name: signupFullName, role: signupRole } }
            });
            if (error) throw error;
            authSay(message, "A new code was sent. Check your inbox and spam folder.", "ok");
            startCooldown(resendBtn, 60);
        } catch (error) {
            authSay(message, friendly(error), "bad");
            if (/rate limit|too many|seconds/i.test(String((error && error.message) || ""))) startCooldown(resendBtn, 60);
            else resendBtn.disabled = false;
        }
    });
}
const changeEmailBtn = document.getElementById("changeEmailBtn");
if (changeEmailBtn && verifyForm && signupForm) {
    changeEmailBtn.addEventListener("click", function () {
        verifyForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
        document.getElementById("otp").value = "";
        authSay(document.getElementById("message"), "", "info");
    });
}

// ==================================
// 3. SIGNUP - STEP 3: USERNAME + PASSWORD (only after OTP)
// ==================================
const accountForm = document.getElementById("accountForm");

if (accountForm) {
    accountForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const message = document.getElementById("message");
        const btn = accountForm.querySelector("button[type=submit]");

        const username = document.getElementById("username").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!/^[a-z0-9_]{3,20}$/.test(username)) return authSay(message, "Username must be 3-20 characters (letters, numbers, _).", "bad");
        if (password.length < 8 || password.length > 72) return authSay(message, "Password must be 8 to 72 characters.", "bad");
        if (password !== confirmPassword) return authSay(message, "Passwords do not match.", "bad");

        authSay(message, "Creating account...", "info");
        busy(btn, true);
        try {
            const { data: sessionData, error: sessionError } = await db.auth.getSession();
            if (sessionError) throw sessionError;
            if (!sessionData.session) throw new Error("Verification session expired. Please sign up again.");
            const user = sessionData.session.user;
            const meta = user.user_metadata || {};
            const fullName = (signupFullName || meta.full_name || "").trim().slice(0, 60);
            const role = ROLES.includes(signupRole) && roleSelect ? signupRole : (ROLES.includes(meta.role) ? meta.role : "student");

            const { data: free, error: checkError } = await db.rpc("username_available", { u: username });
            if (checkError) throw checkError;
            if (free === false) return authSay(message, "This username is already taken.", "bad");

            // Existing account? Never overwrite its password or profile.
            const { data: ownProfile, error: ownError } = await db.from("profiles").select("username").eq("id", user.id).maybeSingle();
            if (ownError) throw ownError;
            if (ownProfile && ownProfile.username) {
                await db.auth.signOut();
                throw new Error("This email already has an account. Please login, or use Forgot password.");
            }

            const { error: passwordError } = await db.auth.updateUser({ password: password });
            if (passwordError) throw passwordError;

            const { error: profileError } = await db.from("profiles").insert({ id: user.id, full_name: fullName, username: username, role: role, is_public: true });
            if (profileError) {
                if (profileError.code === "23505") return authSay(message, "This username was just taken. Please choose another one.", "bad");
                throw profileError;
            }

            authSay(message, "Account created successfully!", "ok");
            await db.auth.signOut();
            setTimeout(function () { window.location.href = "login.html"; }, 1500);
        } catch (error) {
            authSay(message, friendly(error), "bad");
        } finally {
            busy(btn, false);
        }
    });
}

// ==================================
// 4. LOGIN
// ==================================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const message = document.getElementById("loginMessage");
        const btn = loginForm.querySelector("button[type=submit]");
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        authSay(message, "Logging in...", "info");
        busy(btn, true);
        try {
            const { error } = await db.auth.signInWithPassword({ email: email, password: password });
            if (error) throw error;
            authSay(message, "Login successful!", "ok");
            setTimeout(function () { window.location.href = "dashboard.html"; }, 600);
        } catch (error) {
            authSay(message, friendly(error), "bad");
            busy(btn, false);
        }
    });

    // Already logged in? Skip the login page.
    db.auth.getSession().then(function (r) {
        if (r.data.session) window.location.href = "dashboard.html";
    });
}

// ==================================
// 5. SHOW / HIDE PASSWORD (adds a button to every password box on the page)
// ==================================
document.querySelectorAll('input[type="password"]').forEach(function (inp) {
    const wrap = document.createElement("div");
    wrap.style.position = "relative";
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    inp.style.paddingRight = "5rem";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Show";
    btn.setAttribute("aria-label", "Show password");
    btn.setAttribute("aria-pressed", "false");
    btn.style.cssText = "position:absolute;right:.75rem;top:50%;transform:translateY(-50%);background:none;border:0;padding:.25rem .5rem;font-size:.875rem;font-weight:600;color:#6d28d9;cursor:pointer";
    btn.addEventListener("click", function () {
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        btn.textContent = show ? "Hide" : "Show";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        btn.setAttribute("aria-pressed", show ? "true" : "false");
    });
    wrap.appendChild(btn);
});
