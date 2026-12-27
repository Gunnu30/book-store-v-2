const { supabaseServiceRole } = require("../config/db");

exports.findByEmailOrUserName = async (username, email) => {
  const { data, error } = await supabaseServiceRole
    .from('users')
    .select('*')
    .or(`username.eq.${username},email.eq.${email}`)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data;
};

exports.createUser = async (username, email, password, role) => {
  const { data, error } = await supabaseServiceRole
    .from("users")
    .insert([{ username, email, password_hash: password, role }])
    .select()
    .single();
  if (error) throw error;
  return data;
};

exports.findUserByEmail = async (email) => {
  const { data, error } = await supabaseServiceRole
    .from("users")
    .select("*")
    .eq('email', email)
    .maybeSingle();
  if (error) throw error;
  return data;
};

exports.saveResetToken = async (adminId, token) => {
  const expireDate = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { data, error } = await supabaseServiceRole
    .from("password_resets")
    .insert([{ admin_id: adminId, token, expires_at: expireDate, used: false }])
    .select()
    .single();
  if (error) throw error;
  return data;
};

exports.getUser = async (token) => {
  try {
    const { data, error } = await supabaseServiceRole
      .from("password_resets")
      .select("admin_id, expires_at, used")
      .eq("used", false)
      .eq("token", token)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return null;
    }

    return data;
  } catch (e) {
    console.error("getUser (reset token) error:", e.message);
    return null;
  }
};

exports.updatePasswrod = async (user, newPassword) => {
  try {
    const { data, error } = await supabaseServiceRole
      .from("users")
      .update({ password_hash: newPassword })
      .eq("id", user.admin_id)
      .select("id, username, email, role")
      .single();
    if (error) throw error;
    return data;
  } catch (e) {
    console.error("updatePasswrod error:", e.message);
    return null;
  }
};
