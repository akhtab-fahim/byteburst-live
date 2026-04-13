import express from "express"
import { getAllRegistrations, getRegistrationsByEvent, deleteRegistration } from "../controllers/event.controller.js"
import { protect } from "../middlewares/protect.middleware.js"

const eventRouter = express.Router()

eventRouter.get("/registrations", protect, getAllRegistrations)
eventRouter.get("/registrations/:eventId", protect, getRegistrationsByEvent)
eventRouter.delete("/registrations/:registrationId", protect, deleteRegistration)

export { eventRouter }
