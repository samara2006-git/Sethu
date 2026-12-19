package com.relieflink.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class EscalationRequestDto {
    @NotEmpty
    private List<Long> requestIds;
    private String consolidatedDescription;
    private String remarks;

    public List<Long> getRequestIds() { return requestIds; }
    public void setRequestIds(List<Long> requestIds) { this.requestIds = requestIds; }
    public String getConsolidatedDescription() { return consolidatedDescription; }
    public void setConsolidatedDescription(String consolidatedDescription) { this.consolidatedDescription = consolidatedDescription; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
