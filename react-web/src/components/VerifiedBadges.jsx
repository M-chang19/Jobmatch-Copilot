import VerifiedBadge from './components/VerifiedBadge';
import { RatingSummary, ReviewForm, ReviewList } from './components/ReviewSection';
import { ReportButton } from './components/ReportModal';

function CompanyProfile({ company }) {
    return (
        <div>
            <h1>
                {company.name} <VerifiedBadge status={company.verification?.status} />
            </h1>

            <RatingSummary companyId={company._id} />
            <ReviewForm companyId={company._id} onSubmitted={() => window.location.reload()} />
            <ReviewList companyId={company._id} />
        </div>
    );
}