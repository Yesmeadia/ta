import { NextRequest, NextResponse } from 'next/server';
import { collection, addDoc, getDocs, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Registration } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, mobile, zone, designation, institution } = body;

    if (!name || !mobile || !zone || !designation || !institution) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    const registration: Omit<Registration, 'id'> = {
      name,
      mobile,
      zone,
      designation,
      institution,
      attendance: {
        day1_session1: false,
        day1_session2: false,
        day1_session3: false,
        day2_session1: false,
        day2_session2: false,
      },
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(collection(db, 'yesuq'), registration);

    return NextResponse.json({
      success: true,
      id: docRef.id,
      registration,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const q = query(collection(db, 'yesuq'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const registrations: Registration[] = [];
    querySnapshot.forEach((doc) => {
      registrations.push({
        id: doc.id,
        ...doc.data(),
      } as Registration);
    });

    return NextResponse.json({ registrations });
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch registrations' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, attendance } = body;

    if (!id || !attendance) {
      return NextResponse.json(
        { error: 'ID and attendance data are required' },
        { status: 400 }
      );
    }

    const docRef = doc(db, 'yesuq', id);
    await updateDoc(docRef, { attendance });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json(
      { error: 'Failed to update registration' },
      { status: 500 }
    );
  }
}