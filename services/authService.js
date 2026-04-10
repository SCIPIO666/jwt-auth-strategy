const authModel=require('../models/authModel')
const bcrypt=require('bcrypt')
const jwt = require('jsonwebtoken');

const loginUser = async (username, password) => {
  const user = await authModel.findUserByUsername(username);
  if(!user){
    return('user not found,sign up')
  }
  // ... verify password with bcrypt ...
// authService.js
const match = await bcrypt.compare(password, user.password); // Fixed spelling
  if(!match){
    return ('wrong password')
  }
  // Create the "Wristband" (Token)
  const token = jwt.sign(
    { id: user.id, role: user.role }, // Payload: What's inside
    process.env.JWT_SECRET,           // Secret: The "Seal"
    { expiresIn: '1h' }               // Expiry: When it breaks
  );

  return { user, token };
};
async function signUpUser(username,password){
const existingUser = await authModel.findUserByUsername(username);
if (existingUser) throw new Error("User already exists");

const hashedPassword = await bcrypt.hash(password, 10);
  return await authModel.createUser(username, hashedPassword);
}
module.exports = { signUpUser,loginUser };