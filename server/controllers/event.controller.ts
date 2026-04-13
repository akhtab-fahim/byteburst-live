import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma.js";

const userSelect = {
    id: true,
    username: true,
    name: true,
    roll: true,
    email: true,
    dept: true,
    year: true,
    whatsAppNo: true,
}

// helper: verify the requesting user is an admin
const getAdminUser = async (userId: string) => {
    return prisma.user.findUnique({ where: { id: userId } })
}

// Get all registrations across all events
export const getAllRegistrations = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })

        const admin = await getAdminUser(userId)
        if (!admin || admin.role !== "admin") return res.status(StatusCodes.FORBIDDEN).json({ message: "Access denied. Admins only." })

        const registrations = await prisma.registration.findMany({
            include: {
                user: { select: userSelect },
                event: true,
                team: true
            },
            orderBy: { createdAt: "desc" }
        })

        return res.status(StatusCodes.OK).json({
            message: "All registrations retrieved successfully",
            total: registrations.length,
            registrations
        })

    } catch (error: any) {
        console.log(error.code || error.message)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message })
    }
}

// Get all registrations for a specific event
export const getRegistrationsByEvent = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })

        const admin = await getAdminUser(userId)
        if (!admin || admin.role !== "admin") return res.status(StatusCodes.FORBIDDEN).json({ message: "Access denied. Admins only." })

        const { eventId } = req.params

        const event = await prisma.event.findUnique({ where: { id: eventId } })
        if (!event) return res.status(StatusCodes.NOT_FOUND).json({ message: "Event not found" })

        const registrations = await prisma.registration.findMany({
            where: { eventId },
            include: {
                user: { select: userSelect },
                team: true
            },
            orderBy: { createdAt: "desc" }
        })

        return res.status(StatusCodes.OK).json({
            message: "Registrations retrieved successfully",
            event,
            total: registrations.length,
            registrations
        })

    } catch (error: any) {
        console.log(error.code || error.message)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message })
    }
}

// Delete a registration by ID
export const deleteRegistration = async (req: Request, res: Response) => {
    try {
        const userId = req.userId
        if (!userId) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Unauthorized" })

        const admin = await getAdminUser(userId)
        if (!admin || admin.role !== "admin") return res.status(StatusCodes.FORBIDDEN).json({ message: "Access denied. Admins only." })

        const { registrationId } = req.params

        const registration = await prisma.registration.findUnique({ where: { id: registrationId } })
        if (!registration) return res.status(StatusCodes.NOT_FOUND).json({ message: "Registration not found" })

        await prisma.registration.delete({ where: { id: registrationId } })

        return res.status(StatusCodes.OK).json({ message: "Registration deleted successfully" })

    } catch (error: any) {
        console.log(error.code || error.message)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message })
    }
}
