import express from "express"
import { registerForEvent, unregisterFromEvent } from "../controllers/registration.controller.js"
import { protect } from "../middlewares/protect.middleware.js"

const registrationRouter = express.Router()

registrationRouter.post("/register", protect, registerForEvent)
registrationRouter.post("/unregister", protect, unregisterFromEvent)


export { registrationRouter }
