/**
 * BYNOCS Portal - API Service
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    Patient,
    CreatePatientDto,
    Session,
    CreateSessionDto,
    PatientReport,
    CalibrationProfile,
    CreateCalibrationDto,
} from '../models';

@Injectable({
    providedIn: 'root',
})
export class ApiService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:3000';

    // ============ Patients ============

    getPatients(): Observable<Patient[]> {
        return this.http.get<Patient[]>(`${this.baseUrl}/patients`);
    }

    getPatient(id: string): Observable<Patient> {
        return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
    }

    createPatient(data: CreatePatientDto): Observable<Patient> {
        return this.http.post<Patient>(`${this.baseUrl}/patients`, data);
    }

    updatePatient(id: string, data: Partial<CreatePatientDto>): Observable<Patient> {
        return this.http.patch<Patient>(`${this.baseUrl}/patients/${id}`, data);
    }

    deletePatient(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/patients/${id}`);
    }

    // ============ Sessions ============

    getSessions(patientId?: string): Observable<Session[]> {
        const url = patientId
            ? `${this.baseUrl}/sessions/patient/${patientId}`
            : `${this.baseUrl}/sessions`;
        return this.http.get<Session[]>(url);
    }

    getSession(id: string): Observable<Session> {
        return this.http.get<Session>(`${this.baseUrl}/sessions/${id}`);
    }

    createSession(data: CreateSessionDto): Observable<Session> {
        return this.http.post<Session>(`${this.baseUrl}/sessions`, data);
    }

    startSession(id: string): Observable<Session> {
        return this.http.post<Session>(`${this.baseUrl}/sessions/${id}/start`, {});
    }

    // ============ Reports ============

    getPatientReport(patientId: string): Observable<PatientReport> {
        return this.http.get<PatientReport>(`${this.baseUrl}/reports/patients/${patientId}`);
    }

    getPatientReportPdfUrl(patientId: string): string {
        return `${this.baseUrl}/reports/patients/${patientId}/pdf`;
    }

    // ============ Calibration ============

    getCalibrationProfiles(patientId: string): Observable<CalibrationProfile[]> {
        return this.http.get<CalibrationProfile[]>(`${this.baseUrl}/calibration/patient/${patientId}`);
    }

    getDefaultCalibration(patientId: string): Observable<CalibrationProfile> {
        return this.http.get<CalibrationProfile>(`${this.baseUrl}/calibration/patient/${patientId}/default`);
    }

    createCalibration(data: CreateCalibrationDto): Observable<CalibrationProfile> {
        return this.http.post<CalibrationProfile>(`${this.baseUrl}/calibration`, data);
    }

    updateCalibration(id: string, data: Partial<CreateCalibrationDto>): Observable<CalibrationProfile> {
        return this.http.patch<CalibrationProfile>(`${this.baseUrl}/calibration/${id}`, data);
    }

    deleteCalibration(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/calibration/${id}`);
    }
}
