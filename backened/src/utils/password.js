import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

// Convert plain password into a secure hash
export const hashPassword = async (password) => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

// Compare entered password with stored hash
export const comparePassword = async (password, hashedPassword) => {
    return bcrypt.compare(password, hashedPassword);
};
