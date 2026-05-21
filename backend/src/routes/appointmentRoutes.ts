import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Create Appointment
router.post('/', async (req, res) => {
  const { 
    patientName, 
    patientPhone, 
    patientAge, 
    patientGender, 
    hospital, 
    department, 
    date, 
    time, 
    reason 
  } = req.body;

  try {
    const appointment = await prisma.appointment.create({
      data: {
        patientName,
        patientPhone,
        patientAge: parseInt(patientAge) || 0,
        patientGender,
        hospital,
        department,
        date,
        time,
        reason,
        status: 'PENDING'
      }
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error('Failed to create appointment:', error);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

// Get all appointments (for admin)
router.get('/', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

export default router;
