import {BaseService} from '../../core/api/BaseService';

export class FeedbackService extends BaseService {
  getFeedbackTypes() {
    return this.apiService.get('Feedback');
  }

  createFeedback(request: {
    mobileno: string;
    ref_feedbacktype_id: number;
    feedbackdescription: string;
    officename: string;
  }) {
    return this.apiService.post('Feedback', {
      mobileno: request.mobileno,
      ref_feedbacktype_id: request.ref_feedbacktype_id,
      feedbackdescription: request.feedbackdescription,
      officename: request.officename,
    });
  }
}
