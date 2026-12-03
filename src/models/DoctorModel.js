import { serverTimestamp } from 'firebase/firestore';
import { sanitizeForFirestore, deserializeFromFirestore } from '../utils/firestoreUtils';

export class DoctorModel {
  static stripDoctorPrefix(name) {
    return String(name || '')
      .trim()
      .replace(/^(?:(?:dr\.?|डॉ)\s+|(?:ডাঃ|ডা\.|डॉ\.)\s*)+/i, '')
      .trim();
  }

  constructor({
    id = null,
    membershipId = '',
    fullName = '',
    phone = '',
    email = '',
    gender = 'Male',
    dob = '',
    aadharNumber = '',
    bloodGroup = '',
    lastQualification = '',
    experienceYears = '',
    avatarUrl = '',
    permanentAddress = {},
    chamberAddress = {},
    paymentDetails = {},
    verificationStatus = 'PENDING',
    verifiedBy = '',
    verifiedAt = null,
    rejectionReason = '',
    isBlockMember = false,
    memberBlock = '',
    memberAssignedBy = '',
    memberAssignedAt = null,
    createdAt = null,
    createdAtDate = null,
    updatedAt = null,
  } = {}) {
    this.id = id;
    this.membershipId = String(membershipId || '').trim();

    this.fullName = DoctorModel.stripDoctorPrefix(fullName);
    this.phone = String(phone || '').trim();
    this.email = String(email || '').trim();
    this.gender = String(gender || 'Male').trim();
    this.dob = String(dob || '').trim();
    this.aadharNumber = String(aadharNumber || '').replace(/\D/g, '').slice(0, 12);
    this.bloodGroup = String(bloodGroup || '').trim();
    this.lastQualification = String(lastQualification || '').trim();
    this.experienceYears = String(experienceYears ?? '').trim();
    this.avatarUrl = String(avatarUrl || '').trim();

    this.permanentAddress = {
      at: String(permanentAddress?.at || '').trim(),
      po: String(permanentAddress?.po || '').trim(),
      ps: String(permanentAddress?.ps || '').trim(),
      pin: String(permanentAddress?.pin || '').trim(),
      anchalOrMunicipality: String(permanentAddress?.anchalOrMunicipality || '').trim(),
      block: String(permanentAddress?.block || '').trim(),
      dist: String(permanentAddress?.dist || '').trim(),
      state: String(permanentAddress?.state || '').trim(),
    };

    this.chamberAddress = {
      at: String(chamberAddress?.at || '').trim(),
      po: String(chamberAddress?.po || '').trim(),
      ps: String(chamberAddress?.ps || '').trim(),
      pin: String(chamberAddress?.pin || '').trim(),
      anchalOrMunicipality: String(chamberAddress?.anchalOrMunicipality || '').trim(),
      block: String(chamberAddress?.block || '').trim(),
      dist: String(chamberAddress?.dist || '').trim(),
      state: String(chamberAddress?.state || '').trim(),
    };

    this.paymentDetails = {
      utrNo: String(paymentDetails?.utrNo || '').trim(),
      status: paymentDetails?.status || 'SUBMITTED',
      amount:
        paymentDetails?.amount !== undefined &&
        paymentDetails?.amount !== null &&
        paymentDetails?.amount !== '' &&
        !Number.isNaN(Number(paymentDetails.amount))
          ? Number(paymentDetails.amount)
          : null,
      paidAt: paymentDetails?.paidAt || null,
    };

    this.verificationStatus = verificationStatus || 'PENDING';
    this.verifiedBy = String(verifiedBy || '').trim();
    this.verifiedAt = verifiedAt || null;
    this.rejectionReason = String(rejectionReason || '').trim();
    this.isBlockMember = Boolean(isBlockMember);
    this.memberBlock = String(memberBlock || '').trim();
    this.memberAssignedBy = String(memberAssignedBy || '').trim();
    this.memberAssignedAt = memberAssignedAt || null;

    this.createdAt = createdAt;
    this.createdAtDate =
      createdAtDate ||
      (createdAt?.toDate ? createdAt.toDate() : createdAt ? new Date(createdAt) : new Date());
    this.updatedAt = updatedAt;
  }

  // Getters for status & verification
  get isVerified() {
    return this.verificationStatus === 'VERIFIED';
  }

  get isActive() {
    return this.verificationStatus === 'VERIFIED';
  }

  get isPendingVerification() {
    return this.verificationStatus === 'PENDING';
  }

  get isRejectedVerification() {
    return this.verificationStatus === 'REJECTED';
  }

  // Backward-compatible computed getters for UI
  get state() {
    return this.chamberAddress?.state || this.permanentAddress?.state || '';
  }

  get district() {
    return this.chamberAddress?.dist || this.permanentAddress?.dist || '';
  }

  get block() {
    return this.chamberAddress?.block || this.permanentAddress?.block || '';
  }

  get assignedBlock() {
    return this.memberBlock || this.block || '';
  }

  get specialization() {
    return this.lastQualification || 'General Medicine';
  }

  getSpecialization() {
    return this.lastQualification || 'General Medicine';
  }

  get photo() {
    if (this.avatarUrl) return this.avatarUrl;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      this.fullName || 'Practitioner'
    )}&background=159a87&color=ffffff&size=256`;
  }

  get displayName() {
    return this.getDisplayName('en');
  }

  getDisplayName(lang = 'en') {
    const cleaned = DoctorModel.stripDoctorPrefix(this.fullName);
    if (cleaned) return cleaned;
    return lang === 'bn' ? 'সদস্য' : lang === 'hi' ? 'सदस्य' : 'Practitioner';
  }

  get location() {
    return this.getLocation('en');
  }

  getLocation(lang = 'en') {
    const dist = this.chamberAddress?.dist || this.permanentAddress?.dist || '';
    const state = this.chamberAddress?.state || this.permanentAddress?.state || '';
    if (dist && state) return `${dist}, ${state}`;
    return state || dist || (lang === 'bn' ? 'ভারত' : lang === 'hi' ? 'भारत' : 'India');
  }

  getFormattedChamberAddress(lang = 'en') {
    const labels = {
      bn: { at: 'গ্রাম/রাস্তা', po: 'ডাকঘর', ps: 'থানা', block: 'ব্লক', dist: 'জেলা', pin: 'পিন' },
      hi: { at: 'ग्राम/मार्ग', po: 'डाकघर', ps: 'थाना', block: 'प्रखंड', dist: 'ज़िला', pin: 'पिन' },
      en: { at: 'At', po: 'P.O', ps: 'P.S', block: 'Block', dist: 'Dist', pin: 'PIN' },
    }[lang] || { at: 'At', po: 'P.O', ps: 'P.S', block: 'Block', dist: 'Dist', pin: 'PIN' };

    const parts = [];
    if (this.chamberAddress.at) parts.push(`${labels.at}: ${this.chamberAddress.at}`);
    if (this.chamberAddress.po) parts.push(`${labels.po}: ${this.chamberAddress.po}`);
    if (this.chamberAddress.ps) parts.push(`${labels.ps}: ${this.chamberAddress.ps}`);
    if (this.chamberAddress.anchalOrMunicipality) parts.push(this.chamberAddress.anchalOrMunicipality);
    if (this.chamberAddress.block) parts.push(`${labels.block}: ${this.chamberAddress.block}`);
    if (this.chamberAddress.dist) parts.push(`${labels.dist}: ${this.chamberAddress.dist}`);
    if (this.chamberAddress.state) parts.push(this.chamberAddress.state);
    if (this.chamberAddress.pin) parts.push(`${labels.pin}: ${this.chamberAddress.pin}`);
    return parts.join(', ');
  }

  get formattedChamberAddress() {
    return this.getFormattedChamberAddress('en');
  }

  getFormattedPermanentAddress(lang = 'en') {
    const labels = {
      bn: { at: 'গ্রাম/রাস্তা', po: 'ডাকঘর', ps: 'থানা', block: 'ব্লক', dist: 'জেলা', pin: 'পিন' },
      hi: { at: 'ग्राम/मार्ग', po: 'डाकघर', ps: 'थाना', block: 'प्रखंड', dist: 'ज़िला', pin: 'पिन' },
      en: { at: 'At', po: 'P.O', ps: 'P.S', block: 'Block', dist: 'Dist', pin: 'PIN' },
    }[lang] || { at: 'At', po: 'P.O', ps: 'P.S', block: 'Block', dist: 'Dist', pin: 'PIN' };

    const parts = [];
    if (this.permanentAddress.at) parts.push(`${labels.at}: ${this.permanentAddress.at}`);
    if (this.permanentAddress.po) parts.push(`${labels.po}: ${this.permanentAddress.po}`);
    if (this.permanentAddress.ps) parts.push(`${labels.ps}: ${this.permanentAddress.ps}`);
    if (this.permanentAddress.anchalOrMunicipality) parts.push(this.permanentAddress.anchalOrMunicipality);
    if (this.permanentAddress.block) parts.push(`${labels.block}: ${this.permanentAddress.block}`);
    if (this.permanentAddress.dist) parts.push(`${labels.dist}: ${this.permanentAddress.dist}`);
    if (this.permanentAddress.state) parts.push(this.permanentAddress.state);
    if (this.permanentAddress.pin) parts.push(`${labels.pin}: ${this.permanentAddress.pin}`);
    return parts.join(', ');
  }

  get formattedPermanentAddress() {
    return this.getFormattedPermanentAddress('en');
  }

  getExperienceLabel(lang = 'en') {
    if (!this.experienceYears || this.experienceYears === '0') {
      return lang === 'bn' ? 'চিকিৎসক' : lang === 'hi' ? 'चिकित्सक' : 'Practitioner';
    }
    const val = String(this.experienceYears).trim();
    if (/^\d+$/.test(val)) {
      if (lang === 'bn') return `${val}+ বছরের অভিজ্ঞতা`;
      if (lang === 'hi') return `${val}+ वर्ष का अनुभव`;
      return `${val}+ Years Experience`;
    }
    return val;
  }

  get experienceLabel() {
    return this.getExperienceLabel('en');
  }

  get formattedDate() {
    return this.createdAtDate
      ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(this.createdAtDate)
      : '';
  }

  static fromFirestore(docSnap) {
    if (!docSnap || !docSnap.exists()) return null;
    const data = docSnap.data();
    const createdAtDate = data.createdAt?.toDate
      ? data.createdAt.toDate()
      : (data.createdAt ? new Date(data.createdAt) : new Date());

    return new DoctorModel({
      id: docSnap.id,
      membershipId: data.membershipId || '',
      fullName: data.fullName || '',
      phone: data.phone || '',
      email: data.email || '',
      gender: data.gender || '',
      dob: data.dob || '',
      aadharNumber: data.aadharNumber || data.aadhaarNumber || '',
      bloodGroup: data.bloodGroup || '',
      lastQualification: data.lastQualification || '',
      experienceYears: data.experienceYears ?? '',
      avatarUrl: data.avatarUrl || '',
      permanentAddress: deserializeFromFirestore(data.permanentAddress || {}),
      chamberAddress: deserializeFromFirestore(data.chamberAddress || {}),
      paymentDetails: deserializeFromFirestore(data.paymentDetails || {}),
      verificationStatus: data.verificationStatus || 'PENDING',
      verifiedBy: data.verifiedBy || '',
      verifiedAt: data.verifiedAt || null,
      rejectionReason: data.rejectionReason || '',
      isBlockMember: Boolean(data.isBlockMember),
      memberBlock: data.memberBlock || '',
      memberAssignedBy: data.memberAssignedBy || '',
      memberAssignedAt: data.memberAssignedAt || null,
      createdAt: data.createdAt || null,
      createdAtDate,
      updatedAt: data.updatedAt || null,
    });
  }

  validate() {
    const errors = [];
    if (!this.fullName) errors.push('Full name is required.');
    if (!this.phone) errors.push('Phone number is required.');
    if (!this.permanentAddress.state) errors.push('Permanent Address State is required.');
    if (!this.permanentAddress.dist) errors.push('Permanent Address District is required.');
    if (!this.chamberAddress.state) errors.push('Chamber Address State is required.');
    if (!this.chamberAddress.dist) errors.push('Chamber Address District is required.');
    return errors;
  }

  static buildSearchKeywords(source = {}) {
    const tokens = new Set();
    const fields = [
      source.fullName,
      source.membershipId,
      source.lastQualification,
      source.memberBlock,
      source.chamberAddress?.dist,
      source.chamberAddress?.block,
      source.chamberAddress?.state,
      source.permanentAddress?.dist,
      source.permanentAddress?.block,
      source.permanentAddress?.state,
    ];

    fields.forEach((val) => {
      const text = String(val || '').toLowerCase().trim();
      if (!text) return;
      const words = text.split(/[\s.,\-_/()]+/).filter(Boolean);
      words.forEach((word) => {
        if (word.length < 2) return;
        const maxLen = Math.min(word.length, 20);
        for (let i = 2; i <= maxLen; i += 1) {
          tokens.add(word.slice(0, i));
        }
      });
    });

    const mem = String(source.membershipId || '').toLowerCase().trim();
    if (mem) {
      tokens.add(mem);
      tokens.add(mem.replace(/\s+/g, ''));
      const digits = mem.replace(/\D/g, '');
      if (digits) {
        tokens.add(digits);
        tokens.add(String(Number(digits)));
      }
    }

    return Array.from(tokens).slice(0, 120);
  }

  toFirestore({ isNew = false } = {}) {
    const errors = this.validate();
    if (errors.length > 0) {
      throw new Error(`DoctorModel validation failed: ${errors.join(', ')}`);
    }

    const payload = {
      membershipId: this.membershipId,
      fullName: this.fullName,
      phone: this.phone,
      email: this.email,
      gender: this.gender,
      dob: this.dob,
      aadharNumber: this.aadharNumber,
      bloodGroup: this.bloodGroup,
      lastQualification: this.lastQualification,
      experienceYears: this.experienceYears,
      avatarUrl: this.avatarUrl,
      permanentAddress: sanitizeForFirestore(this.permanentAddress || {}),
      chamberAddress: sanitizeForFirestore(this.chamberAddress || {}),
      paymentDetails: sanitizeForFirestore(this.paymentDetails || {}),
      verificationStatus: this.verificationStatus,
      verifiedBy: this.verifiedBy,
      verifiedAt: this.verifiedAt,
      rejectionReason: this.rejectionReason,
      isBlockMember: this.isBlockMember,
      memberBlock: this.memberBlock,
      memberAssignedBy: this.memberAssignedBy,
      memberAssignedAt: this.memberAssignedAt,
      searchKeywords: DoctorModel.buildSearchKeywords(this),
      updatedAt: serverTimestamp(),
    };

    if (isNew || !this.createdAt) {
      payload.createdAt = serverTimestamp();
    }

    return payload;
  }
}
