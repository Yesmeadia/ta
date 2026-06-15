import { NextRequest, NextResponse } from 'next/server';
import { collection, addDoc, getDocs, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Registration } from '@/types';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

const COLLECTIONS = ['june2026', 'reg june 2026'];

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
      displayDate: 'June 2026',
    };

    const docRef = await addDoc(collection(db, 'june2026'), registration);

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
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const registrations: Registration[] = [];

    for (const collectionName of COLLECTIONS) {
      const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);

      querySnapshot.forEach((snapshot) => {
        const data = snapshot.data() as Partial<Registration>;
        registrations.push({
          id: snapshot.id,
          collectionName,
          ...data,
          displayDate: data.displayDate || 'June 2026',
        } as Registration);
      });
    }

    registrations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, attendance, collectionName } = body;

    if (!id || !attendance) {
      return NextResponse.json(
        { error: 'ID and attendance data are required' },
        { status: 400 }
      );
    }

    const targetCollection = collectionName || 'june2026';
    const docRef = doc(db, targetCollection, id);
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