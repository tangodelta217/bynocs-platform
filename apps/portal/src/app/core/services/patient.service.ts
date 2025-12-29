/**
 * BYNOCS Clone - Patient Service
 * API client for patient management
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
    PatientResponse,
    CreatePatientRequest,
    UpdatePatientRequest,
    PaginatedResponse,
    PatientStatus,
} from '@bynocs/contracts';

export interface PatientListParams {
    search?: string;
    status?: PatientStatus;
    consultantId?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

@Injectable({
    providedIn: 'root',
})
export class PatientService {
    private apiUrl = `${environment.apiUrl}/patients`;

    constructor(private http: HttpClient) { }

    getPatients(params: PatientListParams = {}): Observable<PatientResponse[]> {
        let httpParams = new HttpParams();

        if (params.search) httpParams = httpParams.set('search', params.search);
        if (params.status) httpParams = httpParams.set('status', params.status);
        if (params.consultantId) httpParams = httpParams.set('consultantId', params.consultantId);
        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
        if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);

        return this.http.get<PaginatedResponse<PatientResponse>>(this.apiUrl, { params: httpParams })
            .pipe(map(response => response.data));
    }

    getPatient(id: string): Observable<PatientResponse> {
        return this.http.get<PatientResponse>(`${this.apiUrl}/${id}`);
    }

    createPatient(data: CreatePatientRequest): Observable<PatientResponse> {
        return this.http.post<PatientResponse>(this.apiUrl, data);
    }

    updatePatient(id: string, data: UpdatePatientRequest): Observable<PatientResponse> {
        return this.http.patch<PatientResponse>(`${this.apiUrl}/${id}`, data);
    }

    deletePatient(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
