import React, { useEffect, useState } from 'react'
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { getRedirectResult, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';

function Auth({isModel = false}) {
    const dispatch = useDispatch()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const finishGoogleAuth = async (firebaseUser) => {
        if (!firebaseUser.email) {
            throw new Error("Google did not return an email address.")
        }

        const idToken = await firebaseUser.getIdToken()
        const result = await axios.post(
            ServerUrl + "/api/auth/google",
            { name: firebaseUser.displayName || "Google User", email: firebaseUser.email, idToken },
            { withCredentials: true }
        )

        localStorage.setItem("token", result.data.token)
        sessionStorage.setItem("token", result.data.token)
        dispatch(setUserData(result.data.user))
    }

    useEffect(() => {
        const restoreRedirectUser = async () => {
            try {
                const redirectResult = await getRedirectResult(auth)
                if (redirectResult?.user) {
                    setIsLoading(true)
                    await finishGoogleAuth(redirectResult.user)
                }
            } catch (authError) {
                setError(authError?.response?.data?.message || authError?.message || "Google sign-in failed. Please try again.")
            } finally {
                setIsLoading(false)
            }
        }

        restoreRedirectUser()
    }, [])

    const handleGoogleAuth = async () => {
        setIsLoading(true)
        setError("")
        try {
            const response = await signInWithPopup(auth, provider)
            await finishGoogleAuth(response.user)
        } catch (authError) {
            const code = authError?.code || ""

            if (code === "auth/popup-blocked") {
                await signInWithRedirect(auth, provider)
                return
            }

            let message = authError?.response?.data?.message || authError?.message || "Google sign-in failed. Please try again."

            if (code === "auth/popup-closed-by-user") message = "Google sign-in was cancelled."
            if (code === "auth/unauthorized-domain") message = "This domain is not authorized in Firebase Authentication settings."
            if (code === "auth/network-request-failed") message = "Network error. Check your connection and try again."

            setError(message)
            localStorage.removeItem("token")
            sessionStorage.removeItem("token")
            dispatch(setUserData(null))
        } finally {
            setIsLoading(false)
        }
    }

  return (
    <div className={`
      w-full 
      ${isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"}
    `}>
        <motion.div 
        initial={{opacity:0 , y:-40}} 
        animate={{opacity:1 , y:0}} 
        transition={{duration:1.05}}
        className={`
        w-full 
        ${isModel ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-[32px]"}
        bg-white shadow-2xl border border-gray-200
      `}>
            <div className='flex items-center justify-center gap-3 mb-6'>
                <div className='bg-black text-white p-2 rounded-lg'>
                    <BsRobot size={18}/>

                </div>
                <h2 className='font-semibold text-lg'>InterviewIQ.AI</h2>
            </div>

            <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
                Continue with
                <span className='bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2'>
                    <IoSparkles size={16}/>
                    AI Smart Interview

                </span>
            </h1>

            <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8'>
                Sign in to start AI-powered mock interviews,
        track your progress, and unlock detailed performance insights.
            </p>

            {error && (
                <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-700">
                    {error}
                </p>
            )}

            <motion.button 
            type="button"
            onClick={handleGoogleAuth}
            disabled={isLoading}
            whileHover={isLoading ? undefined : {opacity:0.9 , scale:1.03}}
            whileTap={isLoading ? undefined : {opacity:1 , scale:0.98}}
            className='w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md disabled:cursor-not-allowed disabled:opacity-60'>
                <FcGoogle size={20}/>
                {isLoading ? "Signing in..." : "Continue with Google"}
            </motion.button>
        </motion.div>

      
    </div>
  )
}

export default Auth
