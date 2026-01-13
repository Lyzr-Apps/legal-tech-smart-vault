import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Loader2,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  Shield,
  Scale,
  ChevronRight,
  AlertTriangle,
  Info,
  Send,
  Plus,
  Eye,
  Download,
  Upload
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// =============================================================================
// Agent IDs - HARDCODED AS PROVIDED
// =============================================================================

const MATTER_INTAKE_AGENT_ID = '696687cce2fc11fb41b4602f'
const CONTRACT_DRAFTING_AGENT_ID = '696687ebe2fc11fb41b46037'
const LAWYER_REVIEW_AGENT_ID = '6966880de2fc11fb41b46044'

// =============================================================================
// TypeScript Interfaces - Based on ACTUAL Test Response Structures
// =============================================================================

// Matter Intake Agent Response
interface Party {
  name: string
  role: string
}

interface KeyTerm {
  term: string
  description: string
}

interface MatterIntakeResult {
  matter_id: string
  contract_type: string
  parties: Party[]
  key_terms: KeyTerm[]
  urgency_level: string
  complexity_level: string
  estimated_hours: number
  summary: string
  flags: string[]
}

// Contract Analysis & Drafting Agent Response
interface ClauseAnalysis {
  clause_number: string
  clause_title: string
  original_text: string
  risk_level: string
  issues: string[]
  legal_reasoning: string
  suggested_revision: string
}

interface OverallRisk {
  risk_category: string
  severity: string
  description: string
  mitigation: string
}

interface ContractDraftingResult {
  analysis_type: string
  contract_type: string
  draft_document: string
  clause_analysis: ClauseAnalysis[]
  overall_risks: OverallRisk[]
  revision_summary: string
  client_impact: string
  next_steps: string[]
}

// Lawyer Review Agent Response
interface ChecklistItem {
  item: string
  status: string
  priority: string
  notes: string
}

interface ChecklistCategory {
  category: string
  items: ChecklistItem[]
}

interface AIConfidenceLevel {
  section: string
  confidence: string
  confidence_score: number
  reasoning: string
  review_priority: string
}

interface HumanJudgmentRequired {
  section: string
  issue: string
  context: string
  considerations: string[]
  suggested_questions: string[]
}

interface ClientReadySummary {
  executive_summary: string
  key_terms: Array<{ term: string; explanation: string }>
  risk_overview: string
  next_steps: string[]
  timeline: string
}

interface QualityAssurance {
  completeness_check: boolean
  consistency_check: boolean
  compliance_check: boolean
  formatting_check: boolean
}

interface LawyerReviewResult {
  review_id: string
  contract_type: string
  finalization_checklist: ChecklistCategory[]
  ai_confidence_levels: AIConfidenceLevel[]
  human_judgment_required: HumanJudgmentRequired[]
  client_ready_summary: ClientReadySummary
  quality_assurance: QualityAssurance
  lawyer_notes: string[]
}

// =============================================================================
// Matter Storage Type
// =============================================================================

interface SubmittedMatter {
  matter_id: string
  contract_type: string
  summary: string
  urgency_level: string
  complexity_level: string
  estimated_hours: number
  quote_accepted: boolean
  created_at: string
  intake_response?: MatterIntakeResult
  draft_response?: ContractDraftingResult
  review_response?: LawyerReviewResult
}

// =============================================================================
// Form State Type
// =============================================================================

interface MatterFormData {
  contract_type: string
  matter_description: string
  company_name: string
  other_party: string
  key_terms: string
  urgency_level: string
}

// =============================================================================
// Sub-Components (Defined Outside to Prevent Re-creation)
// =============================================================================

function HeroSection({ onStartMatter }: { onStartMatter: () => void }) {
  return (
    <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Scale className="h-12 w-12" />
          <h1 className="text-5xl font-bold">Arcline Legal</h1>
        </div>
        <p className="text-xl text-blue-100 mb-8 max-w-3xl">
          AI-powered legal services platform delivering fixed-price contract drafting, analysis, and lawyer review for startups and businesses.
        </p>
        <div className="flex flex-wrap gap-4">
          <Button size="lg" onClick={onStartMatter} className="bg-white text-blue-900 hover:bg-blue-50">
            <Plus className="mr-2 h-5 w-5" />
            Submit Legal Matter
          </Button>
          <Button size="lg" variant="outline" className="border-white text-white hover:bg-blue-800">
            <Eye className="mr-2 h-5 w-5" />
            View Matters
          </Button>
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-800/50 p-6 rounded-lg border border-blue-700">
            <FileText className="h-8 w-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">1. Matter Intake</h3>
            <p className="text-blue-100 text-sm">AI analyzes your legal matter, extracts key terms, and provides instant complexity assessment.</p>
          </div>
          <div className="bg-blue-800/50 p-6 rounded-lg border border-blue-700">
            <Shield className="h-8 w-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">2. Contract Drafting</h3>
            <p className="text-blue-100 text-sm">Automated contract generation with clause-by-clause risk analysis and legal reasoning.</p>
          </div>
          <div className="bg-blue-800/50 p-6 rounded-lg border border-blue-700">
            <CheckCircle className="h-8 w-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">3. Lawyer Review</h3>
            <p className="text-blue-100 text-sm">Expert review with finalization checklist, confidence scoring, and client-ready summary.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkflowProgress({ currentStage }: { currentStage: 'intake' | 'drafting' | 'review' | 'complete' | null }) {
  const stages = [
    { id: 'intake', label: 'Matter Intake', icon: FileText },
    { id: 'drafting', label: 'Contract Drafting', icon: Shield },
    { id: 'review', label: 'Lawyer Review', icon: CheckCircle }
  ]

  const getStageStatus = (stageId: string) => {
    if (!currentStage) return 'pending'
    const currentIndex = stages.findIndex(s => s.id === currentStage)
    const stageIndex = stages.findIndex(s => s.id === stageId)
    if (currentStage === 'complete') return 'complete'
    if (stageIndex < currentIndex) return 'complete'
    if (stageIndex === currentIndex) return 'active'
    return 'pending'
  }

  return (
    <div className="flex items-center justify-between max-w-3xl mx-auto mb-8">
      {stages.map((stage, idx) => {
        const status = getStageStatus(stage.id)
        const Icon = stage.icon

        return (
          <div key={stage.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center border-2
                ${status === 'complete' ? 'bg-green-100 border-green-500 text-green-700' : ''}
                ${status === 'active' ? 'bg-blue-100 border-blue-500 text-blue-700 animate-pulse' : ''}
                ${status === 'pending' ? 'bg-gray-100 border-gray-300 text-gray-400' : ''}
              `}>
                <Icon className="h-6 w-6" />
              </div>
              <span className={`mt-2 text-xs font-medium ${status === 'pending' ? 'text-gray-400' : 'text-gray-700'}`}>
                {stage.label}
              </span>
            </div>
            {idx < stages.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 ${status === 'complete' ? 'bg-green-500' : 'bg-gray-300'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function MatterSubmissionForm({ onSubmit, loading }: { onSubmit: (data: MatterFormData) => void; loading: boolean }) {
  const [formData, setFormData] = useState<MatterFormData>({
    contract_type: '',
    matter_description: '',
    company_name: '',
    other_party: '',
    key_terms: '',
    urgency_level: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const updateField = (field: keyof MatterFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="contract_type">Contract Type</Label>
          <Select value={formData.contract_type} onValueChange={(val) => updateField('contract_type', val)}>
            <SelectTrigger id="contract_type">
              <SelectValue placeholder="Select contract type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Employment Agreement">Employment Agreement</SelectItem>
              <SelectItem value="NDA">Non-Disclosure Agreement (NDA)</SelectItem>
              <SelectItem value="Service Agreement">Service Agreement</SelectItem>
              <SelectItem value="Consulting Agreement">Consulting Agreement</SelectItem>
              <SelectItem value="Partnership Agreement">Partnership Agreement</SelectItem>
              <SelectItem value="Licensing Agreement">Licensing Agreement</SelectItem>
              <SelectItem value="Lease Agreement">Lease Agreement</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="urgency_level">Urgency Level</Label>
          <Select value={formData.urgency_level} onValueChange={(val) => updateField('urgency_level', val)}>
            <SelectTrigger id="urgency_level">
              <SelectValue placeholder="Select urgency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Low">Low</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="High">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="matter_description">Matter Description</Label>
        <Textarea
          id="matter_description"
          placeholder="Describe your legal matter in detail..."
          value={formData.matter_description}
          onChange={(e) => updateField('matter_description', e.target.value)}
          rows={6}
          className="resize-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="company_name">Your Company Name</Label>
          <Input
            id="company_name"
            placeholder="e.g., Acme Corp"
            value={formData.company_name}
            onChange={(e) => updateField('company_name', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="other_party">Other Party</Label>
          <Input
            id="other_party"
            placeholder="e.g., John Doe"
            value={formData.other_party}
            onChange={(e) => updateField('other_party', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="key_terms">Key Terms & Requirements</Label>
        <Textarea
          id="key_terms"
          placeholder="List any specific terms, clauses, or requirements (e.g., equity vesting, non-compete, IP assignment)..."
          value={formData.key_terms}
          onChange={(e) => updateField('key_terms', e.target.value)}
          rows={4}
          className="resize-none"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading || !formData.contract_type || !formData.matter_description}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing Matter...
          </>
        ) : (
          <>
            <Send className="mr-2 h-5 w-5" />
            Submit Matter
          </>
        )}
      </Button>
    </form>
  )
}

function MatterIntakeResults({ result }: { result: MatterIntakeResult }) {
  const estimatedPrice = result.estimated_hours * 250 // $250/hour mock pricing

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Matter ID</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">{result.matter_id}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Complexity</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={`text-base px-3 py-1 ${
              result.complexity_level === 'High' ? 'bg-red-100 text-red-800' :
              result.complexity_level === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {result.complexity_level}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Estimated Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900">{result.estimated_hours} hrs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Matter Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{result.summary}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Parties Involved</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {result.parties.map((party, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-900">{party.name}</span>
                <Badge variant="outline">{party.role}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Terms Identified</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {result.key_terms.map((term, idx) => (
              <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2">
                <h4 className="font-semibold text-gray-900 mb-1">{term.term}</h4>
                <p className="text-sm text-gray-600">{term.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {result.flags.length > 0 && (
        <Alert variant="default" className="border-yellow-300 bg-yellow-50">
          <AlertTriangle className="h-5 w-5 text-yellow-600" />
          <AlertTitle className="text-yellow-900">Important Flags</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 space-y-1 text-yellow-800">
              {result.flags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1">•</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Fixed Price Quote</CardTitle>
          <CardDescription className="text-blue-700">Upfront pricing based on estimated hours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-blue-900">${estimatedPrice.toLocaleString()}</span>
            <span className="text-sm text-blue-700">({result.estimated_hours} hours × $250/hr)</span>
          </div>
          <p className="text-sm text-blue-800">
            This fixed price includes matter intake, contract drafting with clause analysis, and lawyer review.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function ContractDraftResults({ result }: { result: ContractDraftingResult }) {
  const [showFullDraft, setShowFullDraft] = useState(false)

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high':
        return 'text-red-700 bg-red-100'
      case 'medium':
        return 'text-yellow-700 bg-yellow-100'
      case 'low':
        return 'text-green-700 bg-green-100'
      default:
        return 'text-gray-700 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      <Alert className="border-green-300 bg-green-50">
        <CheckCircle className="h-5 w-5 text-green-600" />
        <AlertTitle className="text-green-900">Draft Generated Successfully</AlertTitle>
        <AlertDescription className="text-green-800">
          Your {result.contract_type} has been drafted and analyzed. Review the full document and risk analysis below.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Contract Draft</CardTitle>
              <CardDescription>Full {result.contract_type} - {result.analysis_type}</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowFullDraft(!showFullDraft)}>
              {showFullDraft ? 'Hide' : 'Show'} Full Draft
            </Button>
          </div>
        </CardHeader>
        {showFullDraft && (
          <CardContent>
            <ScrollArea className="h-96 w-full rounded border bg-gray-50 p-4">
              <pre className="text-xs whitespace-pre-wrap font-mono text-gray-900">
                {result.draft_document}
              </pre>
            </ScrollArea>
          </CardContent>
        )}
        <CardFooter className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download DOCX
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clause-by-Clause Analysis</CardTitle>
          <CardDescription>{result.clause_analysis.length} clauses analyzed</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Clause</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-24">Risk Level</TableHead>
                <TableHead className="w-24">Issues</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.clause_analysis.map((clause) => (
                <TableRow key={clause.clause_number}>
                  <TableCell className="font-medium">{clause.clause_number}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{clause.clause_title}</p>
                      <p className="text-xs text-gray-600 mt-1">{clause.legal_reasoning}</p>
                      {clause.suggested_revision && (
                        <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-900">
                          <strong>Suggested:</strong> {clause.suggested_revision}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRiskColor(clause.risk_level)}>
                      {clause.risk_level}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {clause.issues.length > 0 ? (
                      <Badge variant="outline" className="text-red-600 border-red-300">
                        {clause.issues.length}
                      </Badge>
                    ) : (
                      <span className="text-green-600 text-sm">None</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overall Legal Risks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.overall_risks.map((risk, idx) => (
            <div key={idx} className={`p-4 rounded-lg border-l-4 ${
              risk.severity === 'High' ? 'border-red-500 bg-red-50' :
              risk.severity === 'Medium' ? 'border-yellow-500 bg-yellow-50' :
              'border-green-500 bg-green-50'
            }`}>
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-900">{risk.risk_category}</h4>
                <Badge className={
                  risk.severity === 'High' ? 'bg-red-600 text-white' :
                  risk.severity === 'Medium' ? 'bg-yellow-600 text-white' :
                  'bg-green-600 text-white'
                }>
                  {risk.severity} Severity
                </Badge>
              </div>
              <p className="text-sm text-gray-700 mb-3">{risk.description}</p>
              <div className="bg-white p-3 rounded border">
                <p className="text-xs font-medium text-gray-600 mb-1">Mitigation Strategy:</p>
                <p className="text-sm text-gray-900">{risk.mitigation}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revision Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-4">{result.revision_summary}</p>
          <Separator className="my-4" />
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Client Impact</h4>
            <p className="text-sm text-gray-700">{result.client_impact}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {result.next_steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold">{idx + 1}</span>
                </div>
                <span className="text-gray-700">{step}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

function LawyerReviewResults({ result }: { result: LawyerReviewResult }) {
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical':
        return 'text-red-700 bg-red-100'
      case 'high':
        return 'text-orange-700 bg-orange-100'
      case 'medium':
        return 'text-yellow-700 bg-yellow-100'
      default:
        return 'text-blue-700 bg-blue-100'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'complete':
        return 'text-green-700 bg-green-100'
      case 'in progress':
        return 'text-blue-700 bg-blue-100'
      default:
        return 'text-gray-700 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      <Alert className="border-blue-300 bg-blue-50">
        <Info className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-blue-900">Lawyer Review Complete</AlertTitle>
        <AlertDescription className="text-blue-800">
          Review ID: {result.review_id} - Your {result.contract_type} has undergone comprehensive legal review.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Quality Assurance Checks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              {result.quality_assurance.completeness_check ? (
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              ) : (
                <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              )}
              <p className="text-xs font-medium text-gray-700">Completeness</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              {result.quality_assurance.consistency_check ? (
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              ) : (
                <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              )}
              <p className="text-xs font-medium text-gray-700">Consistency</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              {result.quality_assurance.compliance_check ? (
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              ) : (
                <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              )}
              <p className="text-xs font-medium text-gray-700">Compliance</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              {result.quality_assurance.formatting_check ? (
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              ) : (
                <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              )}
              <p className="text-xs font-medium text-gray-700">Formatting</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Confidence Levels</CardTitle>
          <CardDescription>Model confidence in each section of the agreement</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.ai_confidence_levels.map((level, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{level.section}</span>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(level.review_priority)}>
                        {level.review_priority}
                      </Badge>
                      <span className="text-sm font-semibold text-gray-700">{level.confidence_score}%</span>
                    </div>
                  </div>
                  <Progress value={level.confidence_score} className="h-2" />
                  <p className="text-xs text-gray-600 mt-1">{level.reasoning}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Finalization Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={result.finalization_checklist[0]?.category}>
            <TabsList className="grid w-full grid-cols-3">
              {result.finalization_checklist.map((category) => (
                <TabsTrigger key={category.category} value={category.category}>
                  {category.category}
                </TabsTrigger>
              ))}
            </TabsList>
            {result.finalization_checklist.map((category) => (
              <TabsContent key={category.category} value={category.category} className="space-y-3">
                {category.items.map((item, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 flex-1">{item.item}</h4>
                      <div className="flex gap-2">
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{item.notes}</p>
                  </div>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Human Judgment Required</CardTitle>
          <CardDescription>Sections requiring attorney expertise</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.human_judgment_required.map((item, idx) => (
            <div key={idx} className="border rounded-lg p-4 bg-amber-50 border-amber-200">
              <div className="flex items-start gap-3 mb-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{item.section}</h4>
                  <p className="text-sm text-amber-900 mt-1">{item.issue}</p>
                </div>
              </div>
              <div className="bg-white p-3 rounded border border-amber-200 mb-3">
                <p className="text-xs font-medium text-gray-700 mb-1">Context:</p>
                <p className="text-sm text-gray-900">{item.context}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700">Considerations:</p>
                <ul className="space-y-1">
                  {item.considerations.map((consideration, cidx) => (
                    <li key={cidx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      <span>{consideration}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Client-Ready Summary</CardTitle>
          <CardDescription className="text-blue-700">Professional summary for client delivery</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Executive Summary</h4>
            <p className="text-sm text-blue-800">{result.client_ready_summary.executive_summary}</p>
          </div>

          <Separator />

          <div>
            <h4 className="font-semibold text-blue-900 mb-3">Key Terms Explained</h4>
            <div className="space-y-2">
              {result.client_ready_summary.key_terms.map((term, idx) => (
                <div key={idx} className="bg-white p-3 rounded border border-blue-200">
                  <p className="font-medium text-gray-900 text-sm">{term.term}</p>
                  <p className="text-xs text-gray-700 mt-1">{term.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Risk Overview</h4>
            <p className="text-sm text-blue-800">{result.client_ready_summary.risk_overview}</p>
          </div>

          <Separator />

          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Timeline</h4>
            <div className="flex items-center gap-2 text-blue-800">
              <Clock className="h-4 w-4" />
              <p className="text-sm">{result.client_ready_summary.timeline}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {result.lawyer_notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Lawyer Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.lawyer_notes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                  <ChevronRight className="h-4 w-4 flex-shrink-0 mt-0.5 text-blue-600" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [view, setView] = useState<'dashboard' | 'submit' | 'detail'>('dashboard')
  const [currentMatter, setCurrentMatter] = useState<SubmittedMatter | null>(null)
  const [matters, setMatters] = useState<SubmittedMatter[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentStage, setCurrentStage] = useState<'intake' | 'drafting' | 'review' | 'complete' | null>(null)

  // Handle matter submission
  const handleMatterSubmit = async (formData: MatterFormData) => {
    setLoading(true)
    setError(null)
    setCurrentStage('intake')

    try {
      // Build the message for the Matter Intake Agent
      const message = `I need help drafting a ${formData.contract_type}. ${formData.matter_description}. Company: ${formData.company_name}. Other party: ${formData.other_party}. Key terms: ${formData.key_terms}. Urgency: ${formData.urgency_level}.`

      const result = await callAIAgent(message, MATTER_INTAKE_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const intakeResult = result.response.result as MatterIntakeResult

        const newMatter: SubmittedMatter = {
          matter_id: intakeResult.matter_id,
          contract_type: intakeResult.contract_type,
          summary: intakeResult.summary,
          urgency_level: intakeResult.urgency_level,
          complexity_level: intakeResult.complexity_level,
          estimated_hours: intakeResult.estimated_hours,
          quote_accepted: false,
          created_at: new Date().toISOString(),
          intake_response: intakeResult
        }

        setMatters(prev => [newMatter, ...prev])
        setCurrentMatter(newMatter)
        setView('detail')
        setCurrentStage(null)
      } else {
        setError(result.response.message || 'Failed to process matter intake')
        setCurrentStage(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
      setCurrentStage(null)
    } finally {
      setLoading(false)
    }
  }

  // Handle quote acceptance and draft generation
  const handleGenerateDraft = async () => {
    if (!currentMatter?.intake_response) return

    setLoading(true)
    setError(null)
    setCurrentStage('drafting')

    try {
      const intakeData = currentMatter.intake_response
      const message = `Matter: ${intakeData.contract_type} for ${intakeData.parties.map(p => p.name).join(' and ')}. Key terms: ${intakeData.key_terms.map(t => t.term + ': ' + t.description).join(', ')}. Please draft the agreement and provide clause-by-clause analysis highlighting any legal risks.`

      const result = await callAIAgent(message, CONTRACT_DRAFTING_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const draftResult = result.response.result as ContractDraftingResult

        const updatedMatter = {
          ...currentMatter,
          quote_accepted: true,
          draft_response: draftResult
        }

        setCurrentMatter(updatedMatter)
        setMatters(prev => prev.map(m => m.matter_id === currentMatter.matter_id ? updatedMatter : m))
        setCurrentStage(null)
      } else {
        setError(result.response.message || 'Failed to generate draft')
        setCurrentStage(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
      setCurrentStage(null)
    } finally {
      setLoading(false)
    }
  }

  // Handle lawyer review
  const handleLawyerReview = async () => {
    if (!currentMatter?.draft_response) return

    setLoading(true)
    setError(null)
    setCurrentStage('review')

    try {
      const draftData = currentMatter.draft_response
      const message = `AI Draft: ${draftData.contract_type} with ${draftData.clause_analysis.length} clauses analyzed. Overall risks: ${draftData.overall_risks.map(r => r.risk_category).join(', ')}. Please generate a finalization checklist, flag areas needing human legal judgment, and prepare a client-ready summary explaining the key terms and risks.`

      const result = await callAIAgent(message, LAWYER_REVIEW_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const reviewResult = result.response.result as LawyerReviewResult

        const updatedMatter = {
          ...currentMatter,
          review_response: reviewResult
        }

        setCurrentMatter(updatedMatter)
        setMatters(prev => prev.map(m => m.matter_id === currentMatter.matter_id ? updatedMatter : m))
        setCurrentStage('complete')
        setTimeout(() => setCurrentStage(null), 2000)
      } else {
        setError(result.response.message || 'Failed to complete lawyer review')
        setCurrentStage(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
      setCurrentStage(null)
    } finally {
      setLoading(false)
    }
  }

  // View matter detail
  const viewMatter = (matter: SubmittedMatter) => {
    setCurrentMatter(matter)
    setView('detail')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {view === 'dashboard' && (
        <>
          <HeroSection onStartMatter={() => setView('submit')} />

          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Legal Matters</h2>
                <p className="text-gray-600">Track and manage all submitted legal matters</p>
              </div>
              <Button onClick={() => setView('submit')}>
                <Plus className="mr-2 h-4 w-4" />
                New Matter
              </Button>
            </div>

            {matters.length === 0 ? (
              <Card className="text-center py-16">
                <CardContent>
                  <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No matters submitted yet</h3>
                  <p className="text-gray-500 mb-6">Submit your first legal matter to get started with AI-powered contract drafting</p>
                  <Button onClick={() => setView('submit')}>
                    <Plus className="mr-2 h-4 w-4" />
                    Submit Legal Matter
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matters.map((matter) => (
                  <Card key={matter.matter_id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => viewMatter(matter)}>
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <Badge className={
                          matter.urgency_level === 'High' ? 'bg-red-100 text-red-800' :
                          matter.urgency_level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }>
                          {matter.urgency_level}
                        </Badge>
                        <Badge variant="outline">{matter.complexity_level}</Badge>
                      </div>
                      <CardTitle className="text-lg">{matter.contract_type}</CardTitle>
                      <CardDescription className="text-xs text-gray-500">{matter.matter_id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 line-clamp-3 mb-4">{matter.summary}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(matter.created_at).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <div className="w-full space-y-2">
                        <div className="flex items-center gap-2">
                          {matter.intake_response && <CheckCircle className="h-4 w-4 text-green-600" />}
                          <span className="text-xs text-gray-600">Intake</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {matter.draft_response ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                          )}
                          <span className="text-xs text-gray-600">Draft</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {matter.review_response ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                          )}
                          <span className="text-xs text-gray-600">Review</span>
                        </div>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {view === 'submit' && (
        <div className="max-w-4xl mx-auto px-6 py-12">
          <Button variant="ghost" onClick={() => setView('dashboard')} className="mb-6">
            <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
            Back to Dashboard
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Submit Legal Matter</CardTitle>
              <CardDescription>Provide details about your legal matter for AI-powered analysis and drafting</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {currentStage && <WorkflowProgress currentStage={currentStage} />}

              <MatterSubmissionForm onSubmit={handleMatterSubmit} loading={loading} />
            </CardContent>
          </Card>
        </div>
      )}

      {view === 'detail' && currentMatter && (
        <div className="max-w-6xl mx-auto px-6 py-12">
          <Button variant="ghost" onClick={() => setView('dashboard')} className="mb-6">
            <ChevronRight className="mr-2 h-4 w-4 rotate-180" />
            Back to Dashboard
          </Button>

          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentMatter.contract_type}</h1>
                <p className="text-gray-600">Matter ID: {currentMatter.matter_id}</p>
              </div>
              <div className="flex gap-2">
                <Badge className={
                  currentMatter.urgency_level === 'High' ? 'bg-red-100 text-red-800' :
                  currentMatter.urgency_level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }>
                  {currentMatter.urgency_level} Urgency
                </Badge>
                <Badge variant="outline">{currentMatter.complexity_level} Complexity</Badge>
              </div>
            </div>

            {currentStage && <WorkflowProgress currentStage={currentStage} />}

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          <Tabs defaultValue="intake" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="intake" disabled={!currentMatter.intake_response}>
                <FileText className="mr-2 h-4 w-4" />
                Intake
              </TabsTrigger>
              <TabsTrigger value="draft" disabled={!currentMatter.draft_response}>
                <Shield className="mr-2 h-4 w-4" />
                Draft & Analysis
              </TabsTrigger>
              <TabsTrigger value="review" disabled={!currentMatter.review_response}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Lawyer Review
              </TabsTrigger>
            </TabsList>

            <TabsContent value="intake">
              {currentMatter.intake_response && (
                <>
                  <MatterIntakeResults result={currentMatter.intake_response} />

                  {!currentMatter.quote_accepted && (
                    <Card className="mt-6">
                      <CardHeader>
                        <CardTitle>Ready to proceed?</CardTitle>
                        <CardDescription>Accept the quote to generate your contract draft</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button onClick={handleGenerateDraft} disabled={loading} size="lg" className="w-full">
                          {loading ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Generating Draft...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-5 w-5" />
                              Accept Quote & Generate Draft
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="draft">
              {currentMatter.draft_response && (
                <>
                  <ContractDraftResults result={currentMatter.draft_response} />

                  {!currentMatter.review_response && (
                    <Card className="mt-6">
                      <CardHeader>
                        <CardTitle>Ready for lawyer review?</CardTitle>
                        <CardDescription>Submit for comprehensive legal review and finalization</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button onClick={handleLawyerReview} disabled={loading} size="lg" className="w-full">
                          {loading ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Processing Review...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-5 w-5" />
                              Start Lawyer Review
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="review">
              {currentMatter.review_response && (
                <LawyerReviewResults result={currentMatter.review_response} />
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )
}
