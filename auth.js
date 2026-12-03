// ==================================
// MODERN SETU - SUPABASE CONNECTION
// ==================================

const supabaseUrl = 'https://awfgunaujjkmufawnoxo.supabase.co';
const supabaseKey = 'sb_publishable_e6lJILscF3wLmFAyj8ij2Q_SoRfQhc1';

// Check Supabase Library
if (!window.supabase) {
    throw new Error('Supabase library is not loaded!');
}

// Create Supabase Client
const db = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

// ==================================
// 1. TEST DATABASE CONNECTION
// ==================================

// (connection test removed)


// ==================================
// 2. SIGNUP - SEND OTP
// NAME + EMAIL ONLY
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

        signupFullName = document
            .getElementById("fullName").value.trim();

        signupRole = roleSelect ? roleSelect.value : "student";
        signupEmail = document
            .getElementById("signupEmail").value.trim();

        const message = document.getElementById("message");
        const sendOtpBtn = document.getElementById("sendOtpBtn");

        message.textContent = "Sending OTP...";
        message.className = "text-center text-sm mt-4 text-gray-600";

        sendOtpBtn.disabled = true;

        try {
            const { error } = await db.auth.signInWithOtp({
                email: signupEmail,
                options: {
                    shouldCreateUser: true,
                    data: {
                        full_name: signupFullName,
                        role: signupRole
                    }
                }
            });

            if (error) throw error;

            signupForm.classList.add("hidden");

            document
                .getElementById("verifyForm")
                .classList.remove("hidden");

            message.textContent =
                "OTP sent! Please check your email.";

            message.className =
                "text-center text-sm mt-4 text-green-600";

        } catch (error) {
            message.textContent = error.message;
            message.className =
                "text-center text-sm mt-4 text-red-600";

        } finally {
            sendOtpBtn.disabled = false;
        }
    });
}


// ==================================
// 3. VERIFY OTP
// ==================================

const verifyForm = document.getElementById("verifyForm");

if (verifyForm) {
    verifyForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const token = document
            .getElementById("otp").value.trim();

        const message = document.getElementById("message");

        message.textContent = "Verifying OTP...";
        message.className =
            "text-center text-sm mt-4 text-gray-600";

        try {
            const { data, error } = await db.auth.verifyOtp({
                email: signupEmail,
                token: token,
                type: "email"
            });

            if (error) throw error;

            if (!data.user || !data.session) {
                throw new Error(
                    "OTP verification did not create a session."
                );
            }

            verifyForm.classList.add("hidden");

            document
                .getElementById("accountForm")
                .classList.remove("hidden");

            message.textContent =
                "Email verified! Create your username and password.";

            message.className =
                "text-center text-sm mt-4 text-green-600";

        } catch (error) {
            message.textContent = error.message;
            message.className =
                "text-center text-sm mt-4 text-red-600";
        }
    });
}


// ==================================
// 4. CREATE USERNAME + PASSWORD
// ONLY AFTER OTP VERIFICATION
// ==================================

const accountForm = document.getElementById("accountForm");

if (accountForm) {
    accountForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const username = document
            .getElementById("username").value.trim().toLowerCase();

        const password = document
            .getElementById("signupPassword").value;

        const confirmPassword = document
            .getElementById("confirmPassword").value;

        const message = document.getElementById("message");

        // Username validation
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
            message.textContent =
                "Username must be 3-20 characters (letters, numbers, _).";

            message.className =
                "text-center text-sm mt-4 text-red-600";

            return;
        }

        // Password validation
        if (password.length < 8) {
            message.textContent =
                "Password must be at least 8 characters.";

            message.className =
                "text-center text-sm mt-4 text-red-600";

            return;
        }

        // Confirm password
        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";

            message.className =
                "text-center text-sm mt-4 text-red-600";

            return;
        }

        message.textContent = "Creating account...";
        message.className =
            "text-center text-sm mt-4 text-gray-600";

        try {

            // Check verified session
            const { data: sessionData, error: sessionError } =
                await db.auth.getSession();

            if (sessionError) throw sessionError;

            if (!sessionData.session) {
                throw new Error(
                    "Verification session expired. Please signup again."
                );
            }

            const user = sessionData.session.user;

            // Check username availability
            const { data: existing, error: checkError } = await db
                .from("profiles")
                .select("username")
                .eq("username", username)
                .maybeSingle();

            if (checkError) throw checkError;

            if (existing) {
                message.textContent =
                    "This username is already taken.";

                message.className =
                    "text-center text-sm mt-4 text-red-600";

                return;
            }

            // Existing account? Do not overwrite its password/profile.
            const { data: ownProfile, error: ownError } = await db
                .from("profiles")
                .select("username")
                .eq("id", user.id)
                .maybeSingle();

            if (ownError) throw ownError;

            if (ownProfile && ownProfile.username) {
                await db.auth.signOut();
                throw new Error(
                    "This email already has an account. Please login, or use Forgot password."
                );
            }

            // Set password after verification
            const { data: authData, error: passwordError } =
                await db.auth.updateUser({
                    password: password
                });

            if (passwordError) throw passwordError;

            // Create profile
            const { error: profileError } = await db
                .from("profiles")
                .upsert({
                    id: user.id,
                    full_name: signupFullName,
                    username: username,
                    role: signupRole
                });

            if (profileError) throw profileError;

            message.textContent =
                "Account created successfully!";

            message.className =
                "text-center text-sm mt-4 text-green-600";

            // Logout after signup
            await db.auth.signOut();

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            message.textContent = error.message;

            message.className =
                "text-center text-sm mt-4 text-red-600";
        }
    });
}


// ==================================
// 5. LOGIN
// ==================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const identifier = document
            .getElementById("loginEmail").value.trim();

        const password = document
            .getElementById("loginPassword").value;

        const message = document
            .getElementById("loginMessage");

        const email = identifier.toLowerCase();

        message.textContent = "Logging in...";
        message.className =
            "text-center text-sm mt-4 text-gray-600";

        try {
            const { data, error } = await db.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            message.textContent = "Login successful!";

            message.className =
                "text-center text-sm mt-4 text-green-600";

            setTimeout(function () {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {
            message.textContent = error.message;

            message.className =
                "text-center text-sm mt-4 text-red-600";
        }
    });
}

// Already logged in? Skip login page.
if (loginForm) {
    db.auth.getSession().then(function (r) {
        if (r.data.session) window.location.href = "dashboard.html";
    });
}
