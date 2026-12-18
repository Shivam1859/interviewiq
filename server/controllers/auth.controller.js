import genToken from "../config/token.js"
import User from "../models/user.model.js"


export const googleAuth = async (req,res) => {
    try {
        const name = typeof req.body?.name === "string" ? req.body.name.trim() : ""
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""

        if (!name || !email) {
            return res.status(400).json({ message: "Google account name and email are required." })
        }

        let user = await User.findOne({ email })
        if (!user) {
            user = await User.create({ name, email })
        } else if (!user.name && name) {
            user.name = name
            await user.save()
        }

        const token = await genToken(user._id)
        const isProduction = process.env.NODE_ENV === "production"
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({ user, token })
    } catch (error) {
        console.error("Google auth error:", error)
        return res.status(500).json({ message: "Google authentication failed. Please try again." })
    }
}

export const logOut = async (req,res) => {
    try {
        const isProduction = process.env.NODE_ENV === "production"
        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax"
        })
        return res.status(200).json({ message: "LogOut Successfully" })
    } catch (error) {
         return res.status(500).json({ message: "Logout failed. Please try again." })
    }
    
}
