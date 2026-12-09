# frozen_string_literal: true

# A document gate for your upload flow: accept a genuine document, or reject it and say which
# attack was flagged (printed copy, screen replay or swapped portrait).
# Usage: ruby examples/gate.rb [document.jpg ...]   (default: every doc-*.jpg sample)
require_relative "_common"

run do
  vs = client
  files = ARGV.empty? ? Dir.glob(File.join(SAMPLES_DIR, "doc-*.jpg")).sort : ARGV.map { |p| image_arg(p) }
  files.each do |file|
    outcome, reason = Veristack.gate(vs.document_liveness(file))
    puts format("%-7s %-28s %s", outcome.to_s.upcase, File.basename(file), reason)
  end
end
