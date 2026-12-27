const { supabaseServiceRole } = require("../config/db");

exports.getAllUsers = async () => {
    const { data, error } = await supabaseServiceRole
        .from("users")
        .select("id,username,email,role,created_at")
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
};
